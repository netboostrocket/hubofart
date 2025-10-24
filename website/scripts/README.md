# AI-Powered Artwork Import System

This system processes artwork images from Midjourney folders and imports them into the HubOfArt database with AI-generated metadata.

## Features

- **Automated Image Scanning** - Scans `midjourney_session_1` and `midjourney_session_2` folders
- **Color Extraction** - Extracts dominant color palettes using node-vibrant
- **AI-Powered Metadata** - Uses OpenAI GPT-4 Vision to generate:
  - Unique artistic titles
  - Compelling descriptions
  - Relevant keywords
  - Collection suggestions
  - Style and mood classification
- **Image Optimization** - Converts to WebP with quality optimization
- **S3 Upload** - Automatically uploads to AWS S3
- **Database Population** - Creates complete product records with sizes and materials
- **Comprehensive Reporting** - Generates detailed import reports

## Prerequisites

### 1. Environment Variables

Ensure these variables are set in your `.env` file:

```bash
# Required
DATABASE_URL="postgresql://..."
OPENAI_API_KEY="sk-..."
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
AWS_S3_BUCKET="hubofart-assets"
AWS_REGION="us-east-1"

# Optional
OPENAI_MODEL="gpt-4-vision-preview"  # Default model for image analysis
DEBUG="true"                          # Enable debug logging
```

### 2. Image Folders

Place your Midjourney images in:
- `assets/midjourney_session_1/`
- `assets/midjourney_session_2/`

Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`

### 3. Database

Ensure your database is running and migrations are up to date:

```bash
npm run db:migrate
```

## Usage

### Basic Import

Import all images from Midjourney folders:

```bash
npm run import:artwork
```

Or directly with tsx:

```bash
npx tsx scripts/import-artwork.ts
```

### Dry Run Mode

Test the import without making changes to database or S3:

```bash
npm run import:artwork -- --dry-run
```

This will:
- Scan images
- Extract colors
- Generate AI metadata
- Optimize images locally
- **NOT** upload to S3
- **NOT** insert into database

### Limit Import

Import only the first N images (useful for testing):

```bash
npm run import:artwork -- --limit=10
```

### Enable Debug Logging

```bash
DEBUG=true npm run import:artwork
```

## Import Process

For each image, the script performs these steps:

1. **Color Analysis**
   - Extracts dominant color
   - Identifies vibrant, muted, light, and dark variants
   - Determines image orientation (portrait/landscape/square)

2. **AI Metadata Generation**
   - Sends image to GPT-4 Vision
   - Generates unique artistic title (2-4 words)
   - Creates compelling description (2-3 sentences)
   - Suggests keywords for search/categorization
   - Assigns to appropriate collection
   - Classifies artistic style and mood

3. **Image Optimization**
   - Converts to WebP format
   - Resizes if larger than 2400px width
   - Maintains aspect ratio
   - 90% quality setting

4. **S3 Upload**
   - Uploads to `artwork/optimized/` folder
   - Sets public-read ACL
   - Adds 1-year cache headers
   - Returns public CDN URL

5. **Database Record Creation**
   - Creates Product with AI-generated metadata
   - Creates ProductImage with colors and dimensions
   - Creates 4 ProductSizes (8x10, 12x16, 16x20, 24x36)
   - Creates 3 ProductMaterials (Canvas, Framed, Metal)
   - Links to appropriate Collection (auto-created if needed)

## Collections

The AI will suggest one of these collections:

- **Abstract Dreams** - Abstract and experimental art
- **Nature's Palette** - Nature-inspired artwork
- **Urban Rhythms** - City and urban scenes
- **Minimal Zen** - Minimalist compositions
- **Bold & Vibrant** - High-energy, colorful pieces
- **Ethereal Landscapes** - Dreamy landscapes
- **Pop Culture** - Pop art and cultural references
- **Vintage Nostalgia** - Retro and vintage styles
- **Modern Geometry** - Geometric and structured designs
- **Organic Forms** - Natural, flowing shapes

## Default Pricing

Products are created with these defaults:

**Base Price:** $49.99

**Size Adjustments:**
- 8x10" - Base price
- 12x16" - +$20
- 16x20" - +$40
- 24x36" - +$80

**Material Adjustments:**
- Canvas - Base price
- Framed Print - +$30
- Metal Print - +$50

You can adjust these in the admin dashboard after import.

## Output & Reports

### Console Output

Real-time progress logging with color-coded messages:
- 🔵 INFO - General information
- 🟢 SUCCESS - Successful operations
- 🟡 WARNING - Non-critical issues
- 🔴 ERROR - Failures
- 🟣 DEBUG - Detailed debugging info (when enabled)

### Import Report

After completion, a JSON report is saved to `temp/import-report-{timestamp}.json`:

```json
{
  "stats": {
    "total": 100,
    "successful": 98,
    "failed": 2,
    "skipped": 0,
    "startTime": "2025-01-15T10:00:00.000Z",
    "endTime": "2025-01-15T10:45:30.000Z",
    "errors": [
      {
        "file": "image123.jpg",
        "error": "Invalid image format"
      }
    ]
  },
  "artworks": [
    {
      "filename": "artwork1.jpg",
      "title": "Sunset Reverie",
      "collection": "Ethereal Landscapes",
      "productId": "clx1234567890",
      "s3Url": "https://hubofart-assets.s3.amazonaws.com/..."
    }
  ]
}
```

## Troubleshooting

### Error: "OPENAI_API_KEY environment variable is required"

Ensure your `.env` file contains a valid OpenAI API key:

```bash
OPENAI_API_KEY=sk-proj-...
```

### Error: "Database connection failed"

Check that:
1. PostgreSQL is running (`docker-compose up -d`)
2. `DATABASE_URL` is correct in `.env`
3. Database migrations are applied (`npm run db:migrate`)

### Error: "Failed to upload to S3"

Verify:
1. AWS credentials are correct
2. S3 bucket exists
3. Bucket has proper permissions
4. AWS region is correct

### Rate Limiting

OpenAI API has rate limits. For large imports:
- The script adds 1-second delays between API calls
- Consider upgrading your OpenAI plan for higher limits
- Use `--limit` flag to process in batches

### Memory Issues

For very large images:
- Images are automatically resized to max 2400px width
- Temporary files are cleaned up after upload
- Consider processing in smaller batches with `--limit`

## Advanced Usage

### Custom Processing

You can modify the import behavior by editing:

- `scripts/utils/openai-helper.ts` - Adjust AI prompts and metadata generation
- `scripts/utils/color-extractor.ts` - Change image optimization settings
- `scripts/utils/s3-helper.ts` - Modify S3 upload configuration
- `scripts/import-artwork.ts` - Customize pricing, sizes, materials

### Reprocessing Images

To reprocess images that are already in the database:

1. Delete existing products from database
2. Remove images from S3 bucket
3. Run import script again

Or modify the script to update existing records instead of creating new ones.

## Performance

**Typical Performance:**
- Color extraction: ~0.5s per image
- AI metadata generation: ~2-3s per image (with GPT-4 Vision)
- Image optimization: ~0.5s per image
- S3 upload: ~1-2s per image
- Database operations: ~0.3s per image

**Total:** ~4-6 seconds per image

For 100 images: ~7-10 minutes

## Cost Estimation

**OpenAI GPT-4 Vision API:**
- ~$0.01 per image analysis
- 100 images = ~$1.00

**AWS S3 Storage:**
- Negligible for 100 images (~$0.01/month)

**AWS Data Transfer:**
- First 100GB/month free

## Next Steps

After importing artwork:

1. **Review Products** - Check the generated titles and descriptions in admin dashboard
2. **Adjust Pricing** - Update prices if needed
3. **Generate Mockups** - Run mockup generation script (see below)
4. **Feature Products** - Mark best pieces as featured
5. **Test Shopping** - Browse products and test add-to-cart

---

# Automated Mockup Generation System

This system generates realistic room mockups showing how artwork looks in different interior settings using Canvas API.

## Features

- **Automated Mockup Generation** - Creates 4 mockups per artwork automatically
- **10+ Room Templates** - Diverse room scenes (living rooms, bedrooms, offices, galleries)
- **Realistic Composition** - Perspective-correct artwork placement with frames
- **Multiple Styles** - Modern, contemporary, minimal, industrial, bohemian, traditional
- **Automatic Upload** - Uploads mockups to S3 and creates database records
- **WebP Optimization** - Optimized images for fast web delivery

## Room Templates

The system includes 10 pre-configured room templates:

1. **Modern Living Room** - Bright, minimalist with neutral tones
2. **Contemporary Bedroom** - Cozy with warm lighting
3. **Minimal Office** - Clean, productive workspace
4. **Industrial Loft** - Urban loft with exposed brick
5. **Bohemian Living Room** - Eclectic with plants and textures
6. **Gallery Wall** - White gallery with track lighting
7. **Modern Dining Room** - Elegant dining space
8. **Elegant Hallway** - Long hallway with natural light
9. **Cozy Bedroom** - Warm bedroom above the bed
10. **Minimalist Studio** - Ultra-minimal white space

## Usage

### Basic Mockup Generation

Generate mockups for all products:

```bash
npm run generate:mockups
```

Or directly:

```bash
npx tsx scripts/generate-mockups.ts
```

### Dry Run Mode

Test mockup generation without S3 upload or database changes:

```bash
npm run generate:mockups -- --dry-run
```

### Limit to N Products

Generate mockups for first N products (testing):

```bash
npm run generate:mockups -- --limit=5
```

### Single Product

Generate mockups for a specific product:

```bash
npm run generate:mockups -- --product-id=clx1234567890
```

## Mockup Generation Process

For each product, the script:

1. **Fetches Product** - Gets product with main image from database
2. **Downloads Artwork** - Downloads high-res artwork image
3. **Selects Templates** - Randomly selects 4 room templates
4. **Generates Mockups** - Creates realistic room mockups:
   - Loads/generates room background
   - Composites artwork with perspective correction
   - Adds frame and mat
   - Applies lighting adjustments
   - Adds subtle shadows
5. **Optimizes** - Converts to WebP format
6. **Uploads to S3** - Stores in `mockups/` folder
7. **Creates DB Records** - Adds ProductImage records with type 'MOCKUP'
8. **Cleanup** - Removes temporary files

## Output

### Mockup Images

- **Resolution:** 1920x1080 (Full HD)
- **Format:** WebP
- **Quality:** 85%
- **Naming:** `{product-slug}-{template-id}.webp`
- **Storage:** AWS S3 under `mockups/{product-slug}/`

### Database Records

Each mockup is stored as a ProductImage with:
- `imageType: 'MOCKUP'`
- `displayOrder: 10` (shown after main images)
- Metadata including template, dimensions, file size

### Report

Saved to `temp/mockup-report-{timestamp}.json`:

```json
{
  "stats": {
    "total": 25,
    "successful": 25,
    "failed": 0,
    "mockupsGenerated": 100,
    "startTime": "2025-01-15T11:00:00.000Z",
    "endTime": "2025-01-15T11:08:45.000Z"
  },
  "products": [
    {
      "productId": "clx123",
      "title": "Sunset Reverie",
      "mockupCount": 4,
      "mockups": [
        {
          "template": "modern-living-1",
          "s3Url": "https://...",
          "imageId": "clx456"
        }
      ]
    }
  ],
  "templateDistribution": {
    "modern-living-1": 8,
    "contemporary-bedroom-1": 7,
    ...
  }
}
```

## Performance

**Typical Performance:**
- Background generation: ~0.5s
- Artwork composition: ~1s per mockup
- WebP optimization: ~0.5s
- S3 upload: ~1s
- Database record: ~0.2s

**Total:** ~3 seconds per mockup

For 25 products with 4 mockups each (100 total):
- **Duration:** ~5-8 minutes

## Customization

### Adding Custom Room Templates

Edit `scripts/utils/room-templates.ts`:

```typescript
{
  id: 'my-custom-room',
  name: 'My Custom Room',
  description: 'Description of the room',
  category: 'living_room',
  style: 'modern',
  baseImageUrl: '/mockup-templates/my-room.jpg',
  artworkPlacement: {
    x: 0.5,        // Center X (0-1)
    y: 0.4,        // Center Y (0-1)
    width: 0.25,   // Width as % of room
    maxHeight: 0.35,
    rotation: 0,
    perspective: {
      topLeft: { x: 0.375, y: 0.25 },
      topRight: { x: 0.625, y: 0.25 },
      bottomRight: { x: 0.63, y: 0.55 },
      bottomLeft: { x: 0.37, y: 0.55 },
    },
  },
  lighting: {
    brightness: 0.95,
    contrast: 1.05,
    shadows: true,
  },
}
```

### Using Custom Room Photos

1. Add room photo to `public/mockup-templates/`
2. Update `baseImageUrl` in template config
3. Adjust `artworkPlacement` coordinates to match wall position

### Adjusting Mockups Per Product

Edit `scripts/generate-mockups.ts`:

```typescript
const MOCKUPS_PER_PRODUCT = 5; // Change from 4 to 5
```

## Troubleshooting

### Error: "Canvas installation failed"

Canvas requires system dependencies. Install:

**Ubuntu/Debian:**
```bash
sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

**macOS:**
```bash
brew install pkg-config cairo pango libpng jpeg giflib librsvg
```

### Mockups look distorted

Adjust the `artworkPlacement.perspective` coordinates in the room template to match the wall's perspective in your background image.

### Memory issues

- Reduce `MOCKUPS_PER_PRODUCT`
- Process in smaller batches with `--limit`
- Lower output resolution in mockup generator

## Cost Estimation

**AWS S3 Storage:**
- 100 mockups @ 500KB each = ~50MB
- Cost: ~$0.001/month

**AWS Data Transfer:**
- First 100GB/month free

**Total Cost:** Negligible for typical usage

## Integration with Products

Mockups are automatically displayed on product pages:
- Main carousel includes all mockup images
- Customers can see artwork in real room contexts
- Improves conversion by helping visualization
- No code changes needed - mockups auto-appear

## Support

For issues or questions:
- Check the logs in console output
- Review the JSON report in `temp/`
- Enable debug mode for more details
- Check `.env` configuration
- Verify canvas dependencies are installed
