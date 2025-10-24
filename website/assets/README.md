# Artwork Assets

This folder contains artwork images for import into the HubOfArt database.

## Folder Structure

```
assets/
├── midjourney_session_1/     # Place first batch of Midjourney images here
├── midjourney_session_2/     # Place second batch of Midjourney images here
└── README.md                 # This file
```

## Instructions

### 1. Add Your Midjourney Images

Place your artwork images in the Midjourney session folders:

- **Session 1:** `assets/midjourney_session_1/`
- **Session 2:** `assets/midjourney_session_2/`

### 2. Supported Formats

- `.jpg` / `.jpeg`
- `.png`
- `.webp`

### 3. Image Requirements

**Recommended:**
- Minimum resolution: 2000x2000px
- Maximum size: 10MB per image
- High quality exports from Midjourney

**Note:** Images will be automatically:
- Converted to WebP format
- Resized if larger than 2400px (maintaining aspect ratio)
- Optimized for web delivery

### 4. Run Import

Once images are in place, run:

```bash
npm run import:artwork
```

Or for a dry run (no database/S3 changes):

```bash
npm run import:artwork -- --dry-run
```

## What Happens During Import

For each image, the system will:

1. **Extract Colors** - Identify dominant color palette
2. **Generate Metadata** - Use AI to create:
   - Unique artistic title
   - Compelling description
   - Relevant keywords
   - Collection assignment
   - Style and mood classification
3. **Optimize** - Convert to WebP and optimize for web
4. **Upload** - Store in AWS S3
5. **Create Product** - Add to database with sizes and materials

## Expected Timeline

- **100 images:** ~7-10 minutes
- **200 images:** ~15-20 minutes

Each image takes 4-6 seconds to process (including AI analysis).

## Tips

### Organizing Your Images

- Group similar styles in the same session folder
- Use descriptive filenames (they help the AI generate better titles)
- Remove any duplicate or test images before importing

### Batch Processing

For large collections, consider importing in batches:

```bash
# Test with 10 images first
npm run import:artwork -- --limit=10

# Review results, then import all
npm run import:artwork
```

### Quality Control

After import:
1. Check products in admin dashboard
2. Review AI-generated titles and descriptions
3. Adjust pricing if needed
4. Mark best pieces as featured

## Troubleshooting

**No images found?**
- Ensure images are directly in the session folders (not in subfolders)
- Check that file extensions are supported
- Verify folder paths are correct

**Import failing?**
- Check `.env` file has all required API keys
- Ensure database is running (`docker-compose up -d`)
- Check AWS credentials are valid
- Review console error messages

## Next Steps

After successful import:

1. Generate mockups (coming soon)
2. Review and edit products in admin dashboard
3. Set featured products
4. Test shopping flow
5. Deploy to production

## Documentation

For detailed documentation, see: `scripts/README.md`
