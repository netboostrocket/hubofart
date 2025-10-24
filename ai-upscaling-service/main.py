from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from typing import Optional, List
import os
import uuid
from datetime import datetime
from dotenv import load_dotenv
import aiofiles
from pathlib import Path

from upscaler import RealESRGANUpscaler
from tasks import process_upscale_task

# Load environment variables
load_dotenv()

app = FastAPI(
    title="HubOfArt AI Upscaling Service",
    description="AI-powered image upscaling service using Real-ESRGAN",
    version="1.0.0"
)

# CORS configuration for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        os.getenv("FRONTEND_URL", "http://localhost:3000")
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize upscaler
upscaler = RealESRGANUpscaler()

# Directories
UPLOAD_DIR = Path("uploads")
OUTPUT_DIR = Path("outputs")
UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

# In-memory job storage (replace with Redis/Database in production)
jobs_db = {}


class UpscaleRequest(BaseModel):
    scale: int = 4
    generate_variants: bool = True  # Generate portrait, landscape, square versions


class JobStatus(BaseModel):
    job_id: str
    status: str  # pending, processing, completed, failed
    progress: int
    message: str
    created_at: datetime
    completed_at: Optional[datetime] = None
    output_files: Optional[List[str]] = None
    error: Optional[str] = None


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "service": "HubOfArt AI Upscaling Service",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "upscaler_ready": upscaler.is_ready(),
        "upload_dir": str(UPLOAD_DIR.absolute()),
        "output_dir": str(OUTPUT_DIR.absolute())
    }


@app.post("/upscale", response_model=JobStatus)
async def upscale_image(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    scale: int = 4,
    generate_variants: bool = True
):
    """
    Upload and upscale an image

    Args:
        file: Image file to upscale
        scale: Upscaling factor (2 or 4)
        generate_variants: Generate portrait/landscape/square versions
    """
    # Validate file type
    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="File must be an image")

    # Validate scale
    if scale not in [2, 4]:
        raise HTTPException(status_code=400, detail="Scale must be 2 or 4")

    # Generate job ID
    job_id = str(uuid.uuid4())

    # Save uploaded file
    file_extension = os.path.splitext(file.filename)[1]
    input_path = UPLOAD_DIR / f"{job_id}_input{file_extension}"

    try:
        async with aiofiles.open(input_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Create job record
    job = JobStatus(
        job_id=job_id,
        status="pending",
        progress=0,
        message="Job created, queued for processing",
        created_at=datetime.now()
    )
    jobs_db[job_id] = job

    # Queue upscaling task
    background_tasks.add_task(
        process_upscale_task,
        job_id=job_id,
        input_path=str(input_path),
        output_dir=str(OUTPUT_DIR),
        scale=scale,
        generate_variants=generate_variants,
        jobs_db=jobs_db
    )

    return job


@app.get("/status/{job_id}", response_model=JobStatus)
async def get_job_status(job_id: str):
    """Get the status of an upscaling job"""
    if job_id not in jobs_db:
        raise HTTPException(status_code=404, detail="Job not found")

    return jobs_db[job_id]


@app.get("/download/{job_id}/{filename}")
async def download_file(job_id: str, filename: str):
    """Download an upscaled image"""
    if job_id not in jobs_db:
        raise HTTPException(status_code=404, detail="Job not found")

    job = jobs_db[job_id]
    if job.status != "completed":
        raise HTTPException(status_code=400, detail="Job not completed yet")

    file_path = OUTPUT_DIR / job_id / filename

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        path=file_path,
        filename=filename,
        media_type="image/png"
    )


@app.delete("/job/{job_id}")
async def delete_job(job_id: str):
    """Delete a job and its associated files"""
    if job_id not in jobs_db:
        raise HTTPException(status_code=404, detail="Job not found")

    # Delete input file
    input_files = list(UPLOAD_DIR.glob(f"{job_id}_input.*"))
    for f in input_files:
        f.unlink(missing_ok=True)

    # Delete output directory
    output_path = OUTPUT_DIR / job_id
    if output_path.exists():
        for f in output_path.glob("*"):
            f.unlink()
        output_path.rmdir()

    # Remove from jobs database
    del jobs_db[job_id]

    return {"message": "Job deleted successfully"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
