import os
from datetime import datetime
from pathlib import Path
from typing import Dict
from upscaler import RealESRGANUpscaler


def process_upscale_task(
    job_id: str,
    input_path: str,
    output_dir: str,
    scale: int,
    generate_variants: bool,
    jobs_db: Dict
):
    """
    Background task to process image upscaling

    Args:
        job_id: Unique job identifier
        input_path: Path to input image
        output_dir: Directory to save outputs
        scale: Upscaling factor
        generate_variants: Whether to generate orientation variants
        jobs_db: In-memory job database
    """
    try:
        # Update job status
        jobs_db[job_id].status = "processing"
        jobs_db[job_id].progress = 10
        jobs_db[job_id].message = "Initializing upscaler..."

        # Initialize upscaler
        upscaler = RealESRGANUpscaler()

        if not upscaler.is_ready():
            raise RuntimeError("Upscaler failed to initialize")

        # Create output directory for this job
        job_output_dir = Path(output_dir) / job_id
        job_output_dir.mkdir(parents=True, exist_ok=True)

        jobs_db[job_id].progress = 30
        jobs_db[job_id].message = "Upscaling image..."

        if generate_variants:
            # Generate all variants
            variants = upscaler.upscale_with_variants(
                image_path=input_path,
                output_dir=str(job_output_dir),
                scale=scale
            )

            jobs_db[job_id].progress = 80
            jobs_db[job_id].message = "Calculating print dimensions..."

            # Calculate print dimensions for each variant
            output_files = []
            for variant_type, variant_path in variants.items():
                if variant_path:
                    width_in, height_in = upscaler.get_print_dimensions(variant_path)
                    filename = os.path.basename(variant_path)
                    output_files.append({
                        "type": variant_type,
                        "filename": filename,
                        "path": variant_path,
                        "print_width_inches": round(width_in, 2),
                        "print_height_inches": round(height_in, 2),
                        "url": f"/download/{job_id}/{filename}"
                    })

        else:
            # Single upscale without variants
            output_path = job_output_dir / "upscaled.png"
            upscaler.upscale(input_path, str(output_path), scale)

            jobs_db[job_id].progress = 80
            jobs_db[job_id].message = "Calculating print dimensions..."

            width_in, height_in = upscaler.get_print_dimensions(str(output_path))
            output_files = [{
                "type": "original",
                "filename": "upscaled.png",
                "path": str(output_path),
                "print_width_inches": round(width_in, 2),
                "print_height_inches": round(height_in, 2),
                "url": f"/download/{job_id}/upscaled.png"
            }]

        # Mark as completed
        jobs_db[job_id].status = "completed"
        jobs_db[job_id].progress = 100
        jobs_db[job_id].message = "Upscaling completed successfully"
        jobs_db[job_id].completed_at = datetime.now()
        jobs_db[job_id].output_files = output_files

        print(f"Job {job_id} completed successfully")

    except Exception as e:
        # Mark as failed
        jobs_db[job_id].status = "failed"
        jobs_db[job_id].message = "Upscaling failed"
        jobs_db[job_id].error = str(e)
        jobs_db[job_id].completed_at = datetime.now()

        print(f"Job {job_id} failed: {str(e)}")
