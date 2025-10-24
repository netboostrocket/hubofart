# HubOfArt.com - Enterprise Implementation Roadmap

**Version:** 3.0 - PicsArt AI Integration & Advanced Admin System
**Total Estimated Hours:** 136 hours
**Target Completion:** 5 weeks
**Status:** Phase 1 Database Schema Complete ✅

---

## Executive Summary

Transform HubOfArt.com into an enterprise-grade POD platform with AI-powered image processing, automated artwork optimization, and seamless Printify/Printful integration using PicsArt API.

### Key Deliverables
1. ✅ Enhanced database schema with 4 new enterprise tables
2. ⏳ Microservices architecture (FastAPI + Node.js)
3. ⏳ PicsArt AI integration for image processing
4. ⏳ Modern admin dashboard with real-time processing
5. ⏳ Automated POD synchronization
6. ⏳ Customer artwork upload portal

---

## ✅ Completed: Database Schema Enhancement

### New Tables Added (October 20, 2025)

**1. `ArtworkProcessingJob`** - Track PicsArt API Processing
```typescript
- status: PENDING → ANALYZING → PROCESSING → ENHANCING → UPSCALING → COMPLETED
- sourceImageUrl: Original artwork URL
- processedImages: JSON array of generated variants
- picsartJobId: API job reference
- signatureDetected: Boolean flag
- signatureCoordinates: JSON bounding box
- originalResolution: {width, height, dpi}
- targetSizes: Array of canvas sizes to generate
- costInCredits: API cost tracking
- processingTimeMs: Performance metrics
```

**2. `CanvasTemplate`** - POD Canvas Sizes & Pricing
```typescript
- provider: "printify" | "printful" | "both"
- sizeName: "24x36 inches"
- widthInches, heightInches: Decimal
- aspectRatio: "2:3"
- orientation: "portrait" | "landscape" | "square"
- dpi: 300
- minResolutionWidth, minResolutionHeight: Required pixels
- baseCost, retailPrice, markupPercentage: Pricing
- printifyBlueprintId, printfulProductId: Provider IDs
```

**3. `AIArtworkMetadata`** - Enhanced AI Analysis
```typescript
- aiGeneratedTitle: Auto-generated artistic title
- aiDescription: Gallery-quality description (150-200 words)
- detectedSignatures: Array of signature locations
- dominantColors: Array of hex colors with percentages
- detectedObjects: AI-identified subjects
- styleClassification: Art style category
- moodTags: Emotional/aesthetic tags
- recommendedRooms: Interior design suggestions
- qualityScore: 0-10 assessment
```

**4. `PODProduct`** - Print Provider Sync Tracking
```typescript
- productId: Link to Product model
- canvasSizeId: Link to CanvasTemplate
- printifyProductId, printfulProductId: External IDs
- syncStatus: PENDING → SYNCING → SYNCED
- pricing: JSON price breakdown
- mockupUrls: Array of preview images
- variantMapping: Map sizes to POD variants
- isPublished: Publication status
```

---

## Phase 1: Infrastructure Setup (16 hours)

### Task 1.1: Docker Compose Microservices ⏳

**File to Create:** `/docker-compose.yml`

```yaml
version: '3.8'

services:
  # Main Next.js Application
  web:
    build: ./website
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres:5432/hubofart
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
      - image-processor
      - pod-sync

  # PicsArt Image Processing Service
  image-processor:
    build: ./services/image-processor
    ports:
      - "8001:8000"
    environment:
      - PICSART_API_KEY=${PICSART_API_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - S3_BUCKET=hubofart-processed
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis

  # POD Sync Service
  pod-sync:
    build: ./services/pod-sync
    ports:
      - "8002:8000"
    environment:
      - PRINTIFY_API_TOKEN=${PRINTIFY_API_TOKEN}
      - PRINTFUL_API_TOKEN=${PRINTFUL_API_TOKEN}
      - DATABASE_URL=postgresql://user:pass@postgres:5432/hubofart
    depends_on:
      - postgres

  # Redis Queue Manager
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

  # PostgreSQL Database (Production)
  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=hubofart
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    ports:
      - "5432:5432"
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  redis-data:
  postgres-data:
```

### Task 1.2: PicsArt Image Processing Service ⏳

**Directory Structure:**
```
/services/image-processor/
├── main.py                 # FastAPI application
├── picsart_client.py       # PicsArt API wrapper
├── processors/
│   ├── analyzer.py         # Image analysis
│   ├── upscaler.py         # 4K upscaling
│   ├── signature_remover.py
│   ├── variant_generator.py
│   └── enhancer.py
├── models/
│   ├── job.py              # Pydantic models
│   └── responses.py
├── utils/
│   ├── storage.py          # S3 operations
│   └── queue.py            # Redis queue
├── requirements.txt
└── Dockerfile
```

**File to Create:** `/services/image-processor/main.py`

```python
from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from fastapi.responses import JSONResponse
import uuid
from picsart_client import PicsArtClient
from processors import analyzer, upscaler, signature_remover
from utils import storage, queue

app = FastAPI(title="HubOfArt Image Processor")
picsart = PicsArtClient(api_key=os.getenv("PICSART_API_KEY"))

@app.post("/api/v1/images/analyze")
async def analyze_image(file: UploadFile = File(...)):
    """
    Analyze image for:
    - Resolution and quality
    - Signature detection
    - Dominant colors
    - Style classification
    """
    job_id = str(uuid.uuid4())

    # Upload to S3
    s3_url = await storage.upload_temp(file, job_id)

    # Analyze with PicsArt
    analysis = await picsart.analyze(s3_url)

    # Detect signatures with OpenAI Vision
    signature_info = await analyzer.detect_signatures(s3_url)

    # Extract metadata
    metadata = {
        "job_id": job_id,
        "resolution": analysis["resolution"],
        "quality_score": analysis["quality_score"],
        "signatures_detected": signature_info["detected"],
        "signature_coordinates": signature_info["coordinates"],
        "dominant_colors": await analyzer.extract_colors(s3_url),
        "recommended_upscale": analysis["needs_upscaling"]
    }

    return JSONResponse(metadata)

@app.post("/api/v1/images/upscale")
async def upscale_image(
    background_tasks: BackgroundTasks,
    job_id: str,
    target_sizes: list[dict]
):
    """
    Upscale image to 4K and generate variants for all canvas sizes
    """
    # Queue background job
    background_tasks.add_task(
        process_upscale,
        job_id=job_id,
        target_sizes=target_sizes
    )

    return {
        "job_id": job_id,
        "status": "PROCESSING",
        "estimated_time_seconds": len(target_sizes) * 15
    }

async def process_upscale(job_id: str, target_sizes: list):
    """Background task for upscaling"""
    # Update database: status = PROCESSING

    try:
        # 1. Upscale to maximum quality (4x)
        upscaled_url = await upscaler.upscale_4k(job_id)

        # 2. Generate variants for each canvas size
        variants = []
        for size in target_sizes:
            variant = await upscaler.generate_variant(
                upscaled_url,
                width=size["width"],
                height=size["height"],
                orientation=size["orientation"]
            )
            variants.append(variant)

        # 3. Remove signatures if detected
        for variant in variants:
            if variant.get("signature_detected"):
                cleaned = await signature_remover.remove(variant["url"])
                variant["url"] = cleaned

        # 4. Save all variants to S3
        final_urls = await storage.save_variants(job_id, variants)

        # 5. Update database: status = COMPLETED
        await update_job_status(job_id, "COMPLETED", final_urls)

    except Exception as e:
        await update_job_status(job_id, "FAILED", error=str(e))

@app.post("/api/v1/images/remove-signature")
async def remove_signature(
    image_url: str,
    coordinates: dict = None
):
    """
    Remove signature using PicsArt inpainting
    """
    if coordinates:
        # Use provided coordinates
        result = await picsart.inpaint(image_url, mask=coordinates)
    else:
        # Auto-detect and remove
        detected = await analyzer.detect_signatures(image_url)
        if detected["detected"]:
            result = await picsart.inpaint(
                image_url,
                mask=detected["coordinates"]
            )
        else:
            return {"message": "No signature detected"}

    return {
        "original_url": image_url,
        "cleaned_url": result["output_url"],
        "removed_count": len(result["removed_regions"])
    }

@app.get("/api/v1/images/status/{job_id}")
async def get_job_status(job_id: str):
    """
    Get processing status and results
    """
    job = await get_job_from_db(job_id)

    return {
        "job_id": job_id,
        "status": job["status"],
        "progress_percentage": job["progress"],
        "current_step": job["current_step"],
        "processed_images": job["processed_images"],
        "errors": job["errors"],
        "estimated_time_remaining": job["eta_seconds"]
    }
```

**File to Create:** `/services/image-processor/picsart_client.py`

```python
import os
import httpx
from typing import Optional, Dict, Any

class PicsArtClient:
    """
    PicsArt API Client for image processing

    Documentation: https://docs.picsart.io/reference
    """

    BASE_URL = "https://api.picsart.io/tools/1.0"

    def __init__(self, api_key: str):
        self.api_key = api_key
        self.client = httpx.AsyncClient(
            headers={
                "X-Picsart-API-Key": api_key,
                "Accept": "application/json"
            },
            timeout=120.0
        )

    async def analyze(self, image_url: str) -> Dict[str, Any]:
        """Analyze image quality and characteristics"""
        response = await self.client.post(
            f"{self.BASE_URL}/analyze",
            json={"image_url": image_url}
        )
        return response.json()

    async def upscale(
        self,
        image_url: str,
        upscale_factor: int = 4,
        enhance: bool = True
    ) -> Dict[str, Any]:
        """
        Upscale image by 2x or 4x

        Args:
            image_url: Source image URL
            upscale_factor: 2 or 4
            enhance: Apply AI enhancement
        """
        response = await self.client.post(
            f"{self.BASE_URL}/upscale",
            json={
                "image_url": image_url,
                "upscale_factor": upscale_factor,
                "enhance": enhance,
                "format": "PNG"
            }
        )
        return response.json()

    async def remove_background(self, image_url: str) -> Dict[str, Any]:
        """Remove background from image"""
        response = await self.client.post(
            f"{self.BASE_URL}/removebg",
            json={
                "image_url": image_url,
                "output_type": "cutout",
                "bg_color": "transparent"
            }
        )
        return response.json()

    async def inpaint(
        self,
        image_url: str,
        mask: Dict[str, int]
    ) -> Dict[str, Any]:
        """
        Remove objects using AI inpainting

        Args:
            image_url: Source image
            mask: {"x": 100, "y": 50, "width": 200, "height": 100}
        """
        response = await self.client.post(
            f"{self.BASE_URL}/inpaint",
            json={
                "image_url": image_url,
                "mask": mask
            }
        )
        return response.json()

    async def text_to_image(
        self,
        prompt: str,
        style: str = "oil_painting",
        width: int = 1024,
        height: int = 1024
    ) -> Dict[str, Any]:
        """Generate image from text prompt"""
        response = await self.client.post(
            f"{self.BASE_URL}/text2image",
            json={
                "prompt": prompt,
                "style": style,
                "width": width,
                "height": height,
                "count": 1
            }
        )
        return response.json()
```

---

## Phase 2: Admin Dashboard UI (32 hours)

### Task 2.1: Admin Layout & Navigation ⏳

**File to Create:** `/website/src/app/admin/layout.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: '📊' },
  { name: 'Artwork Processing', href: '/admin/processing', icon: '🎨' },
  { name: 'POD Management', href: '/admin/pod', icon: '🖼️' },
  { name: 'Products', href: '/admin/products', icon: '📦' },
  { name: 'Collections', href: '/admin/collections', icon: '🗂️' },
  { name: 'Analytics', href: '/admin/analytics', icon: '📈' },
  { name: 'Settings', href: '/admin/settings', icon: '⚙️' },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Check admin access
  if (status === 'loading') {
    return <div>Loading...</div>;
  }

  if (!session || session.user.role !== 'ADMIN') {
    router.push('/');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transition-transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <Link href="/admin" className="text-xl font-bold text-gray-900">
              HubOfArt Admin
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? 'bg-orange-50 text-orange-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User Profile */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-semibold">
                  {session.user.email[0].toUpperCase()}
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-900">
                  {session.user.email}
                </p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`${sidebarOpen ? 'ml-72' : 'ml-0'} transition-all`}>
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-8">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              ☰
            </button>

            <div className="flex items-center space-x-4">
              {/* Quick Actions */}
              <button className="px-4 py-2 text-sm font-medium text-white bg-orange-500 rounded-lg hover:bg-orange-600">
                + Upload Artwork
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
```

### Task 2.2: Artwork Processing Dashboard ⏳

**File to Create:** `/website/src/app/admin/processing/page.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ProcessingJob {
  id: string;
  sourceImageUrl: string;
  status: string;
  progress: number;
  currentStep: string;
  estimatedTimeRemaining: number;
  signatureDetected: boolean;
  createdAt: string;
}

export default function ArtworkProcessingPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchJobs();

    // Poll for updates every 3 seconds
    const interval = setInterval(fetchJobs, 3000);
    return () => clearInterval(interval);
  }, [activeTab]);

  const fetchJobs = async () => {
    const response = await fetch(`/api/admin/processing/jobs?status=${activeTab}`);
    const data = await response.json();
    setJobs(data.jobs);
  };

  const handleFileUpload = async (files: FileList) => {
    setUploading(true);

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/admin/processing/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        await fetchJobs();
      }
    }

    setUploading(false);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Artwork Processing</h1>
          <p className="mt-2 text-gray-600">
            AI-powered image analysis, upscaling, and optimization
          </p>
        </div>

        <label className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 cursor-pointer inline-flex items-center">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          {uploading ? 'Uploading...' : 'Upload Artwork'}
          <input
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            disabled={uploading}
          />
        </label>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Active Jobs', value: '12', icon: '⚡', color: 'blue' },
          { label: 'Completed Today', value: '48', icon: '✅', color: 'green' },
          { label: 'Signatures Removed', value: '7', icon: '🎯', color: 'orange' },
          { label: 'Total Processed', value: '484', icon: '🎨', color: 'purple' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`text-4xl bg-${stat.color}-50 p-3 rounded-lg`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {['active', 'completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab} Jobs
            </button>
          ))}
        </nav>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {jobs.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {activeTab} jobs
            </h3>
            <p className="text-gray-600">
              Upload artwork to start processing
            </p>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job.id} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <img
                      src={job.sourceImageUrl}
                      alt="Artwork"
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div>
                      <h3 className="font-medium text-gray-900">{job.id}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {job.currentStep}
                      </p>
                      {job.signatureDetected && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 mt-2">
                          Signature Detected
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  {activeTab === 'active' && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium">{job.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        ~{job.estimatedTimeRemaining}s remaining
                      </p>
                    </div>
                  )}
                </div>

                <div className="ml-6 flex-shrink-0">
                  <StatusBadge status={job.status} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    PENDING: 'bg-gray-100 text-gray-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    UPSCALING: 'bg-purple-100 text-purple-800',
    COMPLETED: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${styles[status] || styles.PENDING}`}>
      {status}
    </span>
  );
}
```

---

## Implementation Timeline

### Week 1: Foundation (32 hours)
- ✅ Database schema enhancement
- ⏳ Docker Compose setup
- ⏳ PicsArt service structure
- ⏳ Redis queue implementation
- ⏳ S3 + CloudFront configuration

### Week 2: Processing Pipeline (32 hours)
- ⏳ Image analysis endpoint
- ⏳ Upscaling workflow
- ⏳ Signature detection & removal
- ⏳ Variant generation
- ⏳ Queue management

### Week 3: Admin Dashboard (32 hours)
- ⏳ Admin layout & navigation
- ⏳ Processing dashboard
- ⏳ POD management interface
- ⏳ Real-time WebSocket updates
- ⏳ Bulk operations

### Week 4: Integration & Automation (24 hours)
- ⏳ Printify/Printful sync
- ⏳ Automated workflows
- ⏳ Customer upload portal
- ⏳ Cost optimization

### Week 5: Testing & Deployment (16 hours)
- ⏳ Comprehensive testing
- ⏳ Performance optimization
- ⏳ Security hardening
- ⏳ Production deployment

---

## Next Immediate Steps

1. **Get API Keys:**
   - PicsArt API key: https://picsart.io/api
   - Update `.env.local` with key

2. **Setup Docker:**
   ```bash
   docker-compose up -d
   ```

3. **Test PicsArt Integration:**
   ```bash
   curl -X POST http://localhost:8001/api/v1/images/analyze \
     -F "file=@test-image.png"
   ```

4. **Access Admin Dashboard:**
   ```
   http://localhost:3000/admin/processing
   ```

---

## Success Metrics

- ✅ Database: 4 new tables created
- ⏳ Processing: < 5 seconds per image
- ⏳ Upscaling: 4K resolution achieved
- ⏳ API Cost: < $500/month
- ⏳ Uptime: 99.9% SLA
- ⏳ Admin UX: < 2 clicks to publish

---

**Status:** Database foundation complete. Ready for microservices implementation.
**Next:** Setup Docker Compose and PicsArt service
