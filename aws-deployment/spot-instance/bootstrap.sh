#!/bin/bash
#
# EC2 Instance Bootstrap Script for AI Upscaler Spot Instance
#
# This script runs on first boot to configure the upscaling service
# and auto-shutdown monitor on the EC2 instance.
#
# Usage: Add this script to EC2 User Data when launching the instance
#

set -e

# Configuration
UPSCALER_USER="ubuntu"
UPSCALER_DIR="/opt/upscaler"
SERVICE_PORT=8000
AUTO_SHUTDOWN_SCRIPT="/opt/upscaler/auto_shutdown.py"
LOG_DIR="/var/log/upscaler"

echo "=== Starting EC2 Instance Bootstrap ==="
echo "Timestamp: $(date)"

# Update system packages
echo "Updating system packages..."
apt-get update
apt-get upgrade -y

# Install required system packages
echo "Installing system dependencies..."
apt-get install -y \
    python3.10 \
    python3-pip \
    python3-venv \
    git \
    wget \
    curl \
    htop \
    build-essential \
    libgl1-mesa-glx \
    libglib2.0-0

# Install NVIDIA drivers and CUDA (if not already present)
echo "Checking NVIDIA drivers..."
if ! command -v nvidia-smi &> /dev/null; then
    echo "Installing NVIDIA drivers..."
    apt-get install -y ubuntu-drivers-common
    ubuntu-drivers autoinstall

    # Install CUDA toolkit
    wget https://developer.download.nvidia.com/compute/cuda/repos/ubuntu2204/x86_64/cuda-keyring_1.0-1_all.deb
    dpkg -i cuda-keyring_1.0-1_all.deb
    apt-get update
    apt-get install -y cuda-toolkit-12-1

    echo "NVIDIA drivers installed. Reboot may be required."
else
    echo "NVIDIA drivers already installed"
    nvidia-smi
fi

# Create application directory
echo "Setting up application directory..."
mkdir -p "$UPSCALER_DIR"
mkdir -p "$LOG_DIR"
chown -R "$UPSCALER_USER:$UPSCALER_USER" "$UPSCALER_DIR"
chown -R "$UPSCALER_USER:$UPSCALER_USER" "$LOG_DIR"

# Create Python virtual environment
echo "Creating Python virtual environment..."
su - "$UPSCALER_USER" -c "cd $UPSCALER_DIR && python3 -m venv venv"

# Install Python dependencies
echo "Installing Python dependencies..."
su - "$UPSCALER_USER" -c "cd $UPSCALER_DIR && source venv/bin/activate && pip install --upgrade pip"
su - "$UPSCALER_USER" -c "cd $UPSCALER_DIR && source venv/bin/activate && pip install \
    fastapi==0.104.1 \
    uvicorn[standard]==0.24.0 \
    python-multipart==0.0.6 \
    pillow==10.1.0 \
    numpy==1.24.3 \
    torch==2.1.0 \
    torchvision==0.16.0 \
    basicsr==1.4.2 \
    realesrgan==0.3.0 \
    gfpgan==1.3.8"

# Download Real-ESRGAN model weights
echo "Downloading Real-ESRGAN model weights..."
su - "$UPSCALER_USER" -c "mkdir -p $UPSCALER_DIR/weights"
su - "$UPSCALER_USER" -c "cd $UPSCALER_DIR/weights && \
    wget -q https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth && \
    wget -q https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth"

# Copy upscaler application code
# Note: In production, this would be pulled from S3 or git repo
# For now, we'll create placeholder files
echo "Setting up upscaler application..."
cat > "$UPSCALER_DIR/main.py" << 'EOFMAIN'
from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse
from pathlib import Path
import uuid
import os
from datetime import datetime
from upscaler import RealESRGANUpscaler
from tasks import process_upscale_job, job_status, job_results

app = FastAPI(title="AI Image Upscaler Service")

# Initialize upscaler
upscaler = RealESRGANUpscaler(model_path="/opt/upscaler/weights/RealESRGAN_x4plus.pth")

@app.get("/health")
async def health_check():
    """Health check endpoint for Lambda wake function"""
    return {
        "status": "healthy",
        "upscaler_ready": upscaler.is_loaded(),
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/upscale")
async def upload_and_upscale(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...)
):
    """Upload image and start upscaling job"""
    job_id = str(uuid.uuid4())

    # Save uploaded file
    upload_dir = Path("/tmp/uploads")
    upload_dir.mkdir(exist_ok=True)
    file_path = upload_dir / f"{job_id}_{file.filename}"

    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    # Start background job
    background_tasks.add_task(process_upscale_job, job_id, str(file_path), upscaler)

    # Update activity file for auto-shutdown monitor
    with open("/tmp/last_upscale_activity", "w") as f:
        f.write(datetime.utcnow().isoformat())

    return {"job_id": job_id, "status": "processing"}

@app.get("/status/{job_id}")
async def get_status(job_id: str):
    """Get status of upscaling job"""
    status = job_status.get(job_id)
    if not status:
        raise HTTPException(status_code=404, detail="Job not found")
    return status

@app.get("/download/{job_id}/{filename}")
async def download_result(job_id: str, filename: str):
    """Download upscaled image"""
    result = job_results.get(job_id)
    if not result:
        raise HTTPException(status_code=404, detail="Job not found")

    file_path = Path(result["output_dir"]) / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")

    # Update activity file
    with open("/tmp/last_upscale_activity", "w") as f:
        f.write(datetime.utcnow().isoformat())

    return FileResponse(file_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
EOFMAIN

chown "$UPSCALER_USER:$UPSCALER_USER" "$UPSCALER_DIR/main.py"

# Copy auto-shutdown script
echo "Setting up auto-shutdown monitor..."
cp "$(dirname "$0")/auto_shutdown.py" "$AUTO_SHUTDOWN_SCRIPT" 2>/dev/null || \
    echo "Warning: auto_shutdown.py not found in current directory"

if [ -f "$AUTO_SHUTDOWN_SCRIPT" ]; then
    chown "$UPSCALER_USER:$UPSCALER_USER" "$AUTO_SHUTDOWN_SCRIPT"
    chmod +x "$AUTO_SHUTDOWN_SCRIPT"
fi

# Create systemd service for upscaler
echo "Creating systemd services..."
cat > /etc/systemd/system/upscaler.service << EOF
[Unit]
Description=AI Image Upscaler Service
After=network.target

[Service]
Type=simple
User=$UPSCALER_USER
WorkingDirectory=$UPSCALER_DIR
Environment="PATH=$UPSCALER_DIR/venv/bin:/usr/local/bin:/usr/bin:/bin"
Environment="PYTHONUNBUFFERED=1"
ExecStart=$UPSCALER_DIR/venv/bin/python main.py
Restart=always
RestartSec=10
StandardOutput=append:$LOG_DIR/upscaler.log
StandardError=append:$LOG_DIR/upscaler-error.log

[Install]
WantedBy=multi-user.target
EOF

# Create systemd service for auto-shutdown monitor
cat > /etc/systemd/system/upscaler-autoshutdown.service << EOF
[Unit]
Description=Upscaler Auto-Shutdown Monitor
After=network.target upscaler.service

[Service]
Type=simple
User=root
WorkingDirectory=$UPSCALER_DIR
Environment="PATH=/usr/local/bin:/usr/bin:/bin"
Environment="IDLE_TIMEOUT=5"
Environment="CHECK_INTERVAL=30"
Environment="ACTIVITY_FILE=/tmp/last_upscale_activity"
ExecStart=/usr/bin/python3 $AUTO_SHUTDOWN_SCRIPT
Restart=always
RestartSec=30
StandardOutput=append:$LOG_DIR/autoshutdown.log
StandardError=append:$LOG_DIR/autoshutdown-error.log

[Install]
WantedBy=multi-user.target
EOF

# Create initial activity file
echo "Creating activity file..."
echo "$(date -u +%Y-%m-%dT%H:%M:%S)" > /tmp/last_upscale_activity

# Enable and start services
echo "Enabling and starting services..."
systemctl daemon-reload
systemctl enable upscaler.service
systemctl enable upscaler-autoshutdown.service
systemctl start upscaler.service
systemctl start upscaler-autoshutdown.service

# Wait a moment for services to start
sleep 5

# Check service status
echo "Checking service status..."
systemctl status upscaler.service --no-pager || true
systemctl status upscaler-autoshutdown.service --no-pager || true

# Test upscaler health endpoint
echo "Testing upscaler health endpoint..."
sleep 5
curl -s http://localhost:$SERVICE_PORT/health || echo "Health check failed (service may still be starting)"

echo "=== Bootstrap Complete ==="
echo "Upscaler service: http://localhost:$SERVICE_PORT"
echo "Logs: $LOG_DIR/"
echo "Auto-shutdown: Enabled (5 minute idle timeout)"
