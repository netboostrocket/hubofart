# HubOfArt.com - Enterprise AI Artwork Platform

## Quick Start with Docker

### Prerequisites
- Docker & Docker Compose installed
- Environment variables configured

### 1. Environment Setup
```bash
# Copy environment template
cp website/.env.example website/.env.local

# Add your API keys
nano website/.env.local
```

### 2. Start All Services
```bash
# Build and start all containers
docker-compose up --build

# Or run in background
docker-compose up -d
```

### 3. Access Services
- **Website**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
- **PicsArt API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Redis**: localhost:6379

### 4. Database Setup
```bash
# Run migrations (first time only)
docker-compose exec web npx prisma db push

# Seed database
docker-compose exec web npx prisma db seed
```

## Architecture

```
┌─────────────────────────────────────────────┐
│         Next.js Web App (Port 3000)         │
│  ┌──────────┐ ┌───────────┐ ┌────────────┐ │
│  │ Frontend │ │ Admin API │ │ Auth Layer │ │
│  └──────────┘ └───────────┘ └────────────┘ │
└─────────────────┬───────────────────────────┘
                  │
         ┌────────┴─────────┐
         │                  │
    ┌────▼────────┐  ┌─────▼──────────┐
    │   PicsArt   │  │     Redis      │
    │   Service   │  │ Queue Manager  │
    │ (Port 8000) │  │  (Port 6379)   │
    └─────────────┘  └────────────────┘
```

## Services

### 1. Web Application (Next.js 15)
- Customer-facing website
- Admin dashboard
- API routes
- Authentication

### 2. PicsArt Processing Service (FastAPI)
- AI image upscaling
- Signature detection & removal
- Background removal
- Variant generation
- Quality enhancement

### 3. Redis Queue
- Job queue management
- Caching layer
- Real-time pub/sub

## Development Commands

```bash
# View logs
docker-compose logs -f web
docker-compose logs -f picsart-service

# Restart a service
docker-compose restart web

# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v

# Run database migrations
docker-compose exec web npx prisma migrate dev

# Access shell in container
docker-compose exec web sh
docker-compose exec picsart-service sh
```

## API Endpoints

### PicsArt Service
- `POST /process` - Submit image for processing
- `GET /status/{job_id}` - Check processing status
- `GET /health` - Service health check

### Web API
- `GET /api/products` - List products
- `GET /api/collections` - List collections
- `POST /api/admin/upload` - Upload artwork
- `GET /api/admin/processing-queue` - View jobs

## Environment Variables

### Required
- `PICSART_API_KEY` - PicsArt API key
- `NEXTAUTH_SECRET` - NextAuth secret
- `DATABASE_URL` - Database connection

### Optional
- `PRINTIFY_API_TOKEN` - Printify integration
- `PRINTFUL_API_TOKEN` - Printful integration
- `OPENAI_API_KEY` - OpenAI for metadata generation

## Production Deployment

See `DEPLOYMENT.md` for production setup instructions.

## Testing

```bash
# Test PicsArt service
curl http://localhost:8000/health

# Test Next.js app
curl http://localhost:3000/api/health

# Test processing workflow
curl -X POST http://localhost:8000/process \
  -H "Content-Type: application/json" \
  -d '{"source_url": "https://example.com/image.jpg", "job_id": "test-123"}'
```

## Troubleshooting

### Port Already in Use
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Database Connection Issues
```bash
# Reset database
docker-compose exec web npx prisma db push --force-reset
```

### Redis Connection Errors
```bash
# Restart Redis
docker-compose restart redis
```

## Support
For issues and questions, see documentation at `/docs`
