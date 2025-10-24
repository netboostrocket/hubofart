from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import httpx
import os
from datetime import datetime

app = FastAPI(title="PicsArt Processing Service", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class ProcessingRequest(BaseModel):
    source_url: str
    job_id: str
    enhancements: Optional[List[str]] = ["upscale", "remove_background"]
    target_sizes: Optional[List[dict]] = None

class JobStatus(BaseModel):
    job_id: str
    status: str
    progress: int
    result_url: Optional[str] = None
    error: Optional[str] = None

# PicsArt API Configuration
PICSART_API_KEY = os.getenv("PICSART_API_KEY", "demo-key")
PICSART_BASE_URL = "https://api.picsart.io/tools/1.0"

# In-memory job storage (use Redis in production)
jobs_db = {}

@app.get("/")
def read_root():
    return {"service": "PicsArt Processing", "status": "running", "version": "1.0.0"}

@app.post("/process")
async def process_artwork(request: ProcessingRequest, background_tasks: BackgroundTasks):
    """Submit artwork for AI processing"""
    job_id = request.job_id
    
    # Initialize job
    jobs_db[job_id] = {
        "status": "ANALYZING",
        "progress": 0,
        "created_at": datetime.now().isoformat()
    }
    
    # Queue background processing
    background_tasks.add_task(process_image_async, job_id, request)
    
    return {
        "job_id": job_id,
        "status": "queued",
        "message": "Processing started"
    }

@app.get("/status/{job_id}")
def get_job_status(job_id: str):
    """Get processing job status"""
    if job_id not in jobs_db:
        raise HTTPException(status_code=404, detail="Job not found")
    
    return jobs_db[job_id]

async def process_image_async(job_id: str, request: ProcessingRequest):
    """Background task for image processing"""
    try:
        async with httpx.AsyncClient() as client:
            # Simulate PicsArt API calls
            jobs_db[job_id]["status"] = "PROCESSING"
            jobs_db[job_id]["progress"] = 25
            
            # Step 1: Upscale
            if "upscale" in request.enhancements:
                jobs_db[job_id]["status"] = "UPSCALING"
                jobs_db[job_id]["progress"] = 50
                # In production: call PicsArt upscale API
                
            # Step 2: Background removal
            if "remove_background" in request.enhancements:
                jobs_db[job_id]["status"] = "ENHANCING"
                jobs_db[job_id]["progress"] = 75
                # In production: call PicsArt bg removal API
            
            # Step 3: Generate variants
            jobs_db[job_id]["status"] = "GENERATING_VARIANTS"
            jobs_db[job_id]["progress"] = 90
            
            # Complete
            jobs_db[job_id]["status"] = "COMPLETED"
            jobs_db[job_id]["progress"] = 100
            jobs_db[job_id]["result_url"] = request.source_url  # In production: actual processed URL
            jobs_db[job_id]["completed_at"] = datetime.now().isoformat()
            
    except Exception as e:
        jobs_db[job_id]["status"] = "FAILED"
        jobs_db[job_id]["error"] = str(e)

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
