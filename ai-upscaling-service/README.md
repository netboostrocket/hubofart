# HubOfArt AI Upscaling Service

AI-powered image upscaling service using Real-ESRGAN for print-quality art generation.

## Features

- **AI Upscaling**: 2x or 4x upscaling using Real-ESRGAN models
- **Multi-Variant Generation**: Automatic portrait, landscape, and square crops
- **Print Dimension Calculation**: Automatic calculation of print sizes at 300 DPI
- **RESTful API**: FastAPI-based endpoints for easy integration
- **Background Processing**: Async job processing for large images
- **CORS Support**: Configured for Next.js frontend integration

## Tech Stack

- **FastAPI**: High-performance async web framework
- **Real-ESRGAN**: State-of-the-art AI upscaling
- **PyTorch**: Deep learning framework
- **Pillow & OpenCV**: Image processing
- **Celery & Redis**: (Optional) Distributed task queue

## Prerequisites

- Python 3.8 or higher
- pip package manager
- (Optional) CUDA-capable GPU for faster processing

### Ubuntu/Debian Prerequisites

```bash
# Install Python venv
sudo apt-get update
sudo apt-get install -y python3.12-venv python3-pip

# Optional: Install CUDA for GPU acceleration
# Follow NVIDIA CUDA installation guide for your system
```

## Installation

### 1. Create Virtual Environment

```bash
cd ai-upscaling-service
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 4. Download Models (Automatic)

Models will be automatically downloaded on first run. Alternatively, manually download:

```bash
mkdir -p models
cd models
wget https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
```

## Usage

### Start the Server

```bash
# Development
python main.py

# Production with Uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### API Endpoints

#### Health Check
```bash
GET /health
```

#### Upscale Image
```bash
POST /upscale
Content-Type: multipart/form-data

Parameters:
- file: Image file (required)
- scale: 2 or 4 (default: 4)
- generate_variants: true/false (default: true)

Response:
{
  "job_id": "uuid",
  "status": "pending",
  "progress": 0,
  "message": "Job created",
  "created_at": "2025-10-17T..."
}
```

#### Check Job Status
```bash
GET /status/{job_id}

Response:
{
  "job_id": "uuid",
  "status": "completed",
  "progress": 100,
  "message": "Upscaling completed successfully",
  "output_files": [
    {
      "type": "original",
      "filename": "upscaled_original.png",
      "print_width_inches": 26.67,
      "print_height_inches": 40.0,
      "url": "/download/{job_id}/upscaled_original.png"
    },
    // ... more variants
  ]
}
```

#### Download Upscaled Image
```bash
GET /download/{job_id}/{filename}
```

#### Delete Job
```bash
DELETE /job/{job_id}
```

## Example Usage with cURL

```bash
# Upload and upscale image
curl -X POST "http://localhost:8000/upscale" \
  -F "file=@/path/to/image.jpg" \
  -F "scale=4" \
  -F "generate_variants=true"

# Response: {"job_id": "abc-123-def", ...}

# Check status
curl "http://localhost:8000/status/abc-123-def"

# Download result
curl "http://localhost:8000/download/abc-123-def/upscaled_original.png" \
  --output upscaled.png
```

## Integration with Next.js Frontend

The service is pre-configured with CORS for the Next.js frontend running on `http://localhost:3000`.

Frontend API client example:

```typescript
// Upload image
const formData = new FormData();
formData.append('file', file);
formData.append('scale', '4');
formData.append('generate_variants', 'true');

const response = await fetch('http://localhost:8000/upscale', {
  method: 'POST',
  body: formData,
});

const { job_id } = await response.json();

// Poll for status
const checkStatus = async () => {
  const statusRes = await fetch(`http://localhost:8000/status/${job_id}`);
  const status = await statusRes.json();

  if (status.status === 'completed') {
    // Download files or update UI
    console.log('Upscaling complete!', status.output_files);
  }
};
```

## Print Quality Guidelines

The service automatically calculates print dimensions at 300 DPI:

- **Minimum recommended resolution**: 2400x3000px (8x10" print)
- **Standard sizes**:
  - 8x10": 2400x3000px
  - 11x14": 3300x4200px
  - 16x20": 4800x6000px
  - 24x36": 7200x10800px

4x upscaling a 1000x1500px image results in 4000x6000px (~13x20" print quality).

## Model Information

### RealESRGAN_x4plus
- **Scale**: 4x
- **Best for**: General photos and artworks
- **Model size**: ~65MB
- **Quality**: High quality, balanced speed

### RealESRGAN_x2plus
- **Scale**: 2x
- **Best for**: Already high-res images
- **Model size**: ~65MB
- **Quality**: Very high quality, faster

## Performance

- **CPU Mode**: ~10-30 seconds per image (depending on size)
- **GPU Mode (CUDA)**: ~2-5 seconds per image
- **Memory**: ~2-4GB RAM, ~4-6GB VRAM (GPU mode)

## Troubleshooting

### CUDA Out of Memory
Reduce tile size in `upscaler.py`:
```python
tile=200  # Reduce from 400
```

### Model Download Issues
Manually download models to `models/` directory from:
https://github.com/xinntao/Real-ESRGAN/releases

### Import Errors
Ensure all dependencies are installed:
```bash
pip install -r requirements.txt --upgrade
```

## Roadmap

- [ ] Celery integration for distributed processing
- [ ] Redis-based job persistence
- [ ] MongoDB integration for user upload history
- [ ] Automatic Printify/Printful product creation
- [ ] Batch processing API
- [ ] WebSocket support for real-time progress
- [ ] Image optimization before upscaling
- [ ] Support for more AI models (GFPGAN for faces, etc.)

## License

MIT
