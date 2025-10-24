/**
 * AI-Powered Artwork Import Script
 *
 * Processes artwork from Midjourney folders and imports them into the database:
 * - Scans midjourney_session_1 and midjourney_session_2 folders
 * - Extracts color palettes using node-vibrant
 * - Generates AI-powered names and descriptions using OpenAI GPT-4 Vision
 * - Optimizes images and uploads to AWS S3
 * - Creates database records via Prisma
 * - Generates detailed import report
 *
 * Usage:
 *   npx tsx scripts/import-artwork.ts
 *   npx tsx scripts/import-artwork.ts --dry-run
 *   npx tsx scripts/import-artwork.ts --limit 10
 */

import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import Logger from './utils/logger';
import ColorExtractor from './utils/color-extractor';
import OpenAIHelper from './utils/openai-helper';
import S3Helper from './utils/s3-helper';

// Initialize
const prisma = new PrismaClient();
const logger = new Logger(process.env.DEBUG === 'true');
const colorExtractor = new ColorExtractor(logger);
const openaiHelper = new OpenAIHelper(logger);
const s3Helper = new S3Helper(logger);

// Configuration
const MIDJOURNEY_FOLDERS = [
  path.join(process.cwd(), 'assets', 'midjourney_session_1'),
  path.join(process.cwd(), 'assets', 'midjourney_session_2'),
];

const TEMP_FOLDER = path.join(process.cwd(), 'temp', 'optimized');
const SUPPORTED_FORMATS = ['.jpg', '.jpeg', '.png', '.webp'];

// Parse command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const limit = limitArg ? parseInt(limitArg.split('=')[1]) : undefined;

interface ImportStats {
  total: number;
  successful: number;
  failed: number;
  skipped: number;
  startTime: Date;
  endTime?: Date;
  errors: Array<{ file: string; error: string }>;
}

interface ProcessedArtwork {
  filename: string;
  originalPath: string;
  optimizedPath: string;
  s3Url: string;
  metadata: any;
  colors: any;
  dimensions: any;
  productId?: string;
}

/**
 * Main import function
 */
async function main() {
  logger.info('🎨 AI-Powered Artwork Import Script');
  logger.info('=====================================\n');

  if (isDryRun) {
    logger.warning('Running in DRY RUN mode - no changes will be made to database or S3\n');
  }

  if (limit) {
    logger.info(`Limiting import to ${limit} artworks\n`);
  }

  const stats: ImportStats = {
    total: 0,
    successful: 0,
    failed: 0,
    skipped: 0,
    startTime: new Date(),
    errors: [],
  };

  try {
    // Step 1: Verify environment
    await verifyEnvironment();

    // Step 2: Create temp folder
    ensureTempFolder();

    // Step 3: Scan folders for images
    const imageFiles = await scanImageFolders();
    stats.total = imageFiles.length;

    logger.info(`Found ${imageFiles.length} images to process\n`);

    if (imageFiles.length === 0) {
      logger.warning('No images found in Midjourney folders. Please add images to:');
      MIDJOURNEY_FOLDERS.forEach((folder) => logger.warning(`  - ${folder}`));
      return;
    }

    // Step 4: Process each image
    const filesToProcess = limit ? imageFiles.slice(0, limit) : imageFiles;
    const processedArtworks: ProcessedArtwork[] = [];

    for (let i = 0; i < filesToProcess.length; i++) {
      const imagePath = filesToProcess[i];
      const filename = path.basename(imagePath);

      logger.info(`\n[${i + 1}/${filesToProcess.length}] Processing: ${filename}`);
      logger.info('━'.repeat(60));

      try {
        const processed = await processArtwork(imagePath);
        processedArtworks.push(processed);
        stats.successful++;

        logger.success(`✓ Successfully processed: ${processed.metadata.title}`);
      } catch (error: any) {
        stats.failed++;
        stats.errors.push({ file: filename, error: error.message });
        logger.error(`✗ Failed to process ${filename}:`, error.message);
      }
    }

    // Step 5: Generate report
    stats.endTime = new Date();
    generateReport(stats, processedArtworks);

    logger.success(`\n✓ Import complete! Processed ${stats.successful}/${stats.total} artworks`);
  } catch (error: any) {
    logger.error('Import failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Verify environment variables and dependencies
 */
async function verifyEnvironment() {
  logger.info('Verifying environment...');

  const required = [
    'DATABASE_URL',
    'OPENAI_API_KEY',
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY',
    'AWS_S3_BUCKET',
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0 && !isDryRun) {
    logger.error('Missing required environment variables:');
    missing.forEach((key) => logger.error(`  - ${key}`));
    throw new Error('Environment check failed');
  }

  // Test database connection
  if (!isDryRun) {
    try {
      await prisma.$connect();
      logger.success('✓ Database connection successful');
    } catch (error) {
      logger.error('Database connection failed:', error);
      throw error;
    }
  }

  logger.success('✓ Environment verified\n');
}

/**
 * Ensure temp folder exists
 */
function ensureTempFolder() {
  if (!fs.existsSync(TEMP_FOLDER)) {
    fs.mkdirSync(TEMP_FOLDER, { recursive: true });
    logger.info(`Created temp folder: ${TEMP_FOLDER}`);
  }
}

/**
 * Scan Midjourney folders for images
 */
async function scanImageFolders(): Promise<string[]> {
  logger.info('Scanning Midjourney folders...');

  const imageFiles: string[] = [];

  for (const folder of MIDJOURNEY_FOLDERS) {
    if (!fs.existsSync(folder)) {
      logger.warning(`Folder not found: ${folder}`);
      continue;
    }

    const files = fs.readdirSync(folder);
    const images = files
      .filter((file) => {
        const ext = path.extname(file).toLowerCase();
        return SUPPORTED_FORMATS.includes(ext);
      })
      .map((file) => path.join(folder, file));

    imageFiles.push(...images);
    logger.info(`  Found ${images.length} images in ${path.basename(folder)}`);
  }

  return imageFiles;
}

/**
 * Process a single artwork
 */
async function processArtwork(imagePath: string): Promise<ProcessedArtwork> {
  const filename = path.basename(imagePath);
  const slug = generateSlug(filename);

  // 1. Extract colors
  logger.info('  → Extracting color palette...');
  const colors = await colorExtractor.extractColors(imagePath);

  // 2. Get dimensions and orientation
  logger.info('  → Analyzing image properties...');
  const dimensions = await colorExtractor.getImageDimensions(imagePath);
  const orientation = await colorExtractor.getOrientation(imagePath);

  // 3. Generate metadata with AI
  logger.info('  → Generating AI-powered metadata...');
  const metadata = await openaiHelper.analyzeArtwork(imagePath, {
    dominant: colors.dominant,
    vibrant: colors.vibrant,
  });

  // 4. Optimize image
  logger.info('  → Optimizing image...');
  const optimizedFilename = `${slug}.webp`;
  const optimizedPath = path.join(TEMP_FOLDER, optimizedFilename);
  await colorExtractor.optimizeImage(imagePath, optimizedPath, 2400);

  // 5. Upload to S3
  let s3Url = '';
  if (!isDryRun) {
    logger.info('  → Uploading to S3...');
    const s3Key = s3Helper.generateArtworkKey(optimizedFilename, 'optimized');
    s3Url = await s3Helper.uploadFile(optimizedPath, s3Key, 'image/webp');
  } else {
    s3Url = `https://example.com/${slug}.webp`;
    logger.info('  → Skipping S3 upload (dry run)');
  }

  // 6. Create database record
  let productId: string | undefined;
  if (!isDryRun) {
    logger.info('  → Creating database record...');
    productId = await createProductInDatabase({
      title: metadata.title,
      slug,
      description: metadata.description,
      keywords: metadata.keywords,
      collection: metadata.suggestedCollection,
      style: metadata.artisticStyle,
      mood: metadata.mood,
      imageUrl: s3Url,
      colors,
      dimensions,
      orientation,
    });
  } else {
    logger.info('  → Skipping database insert (dry run)');
  }

  return {
    filename,
    originalPath: imagePath,
    optimizedPath,
    s3Url,
    metadata,
    colors,
    dimensions,
    productId,
  };
}

/**
 * Create product in database
 */
async function createProductInDatabase(data: any): Promise<string> {
  try {
    // Find or create collection
    let collection = await prisma.collection.findFirst({
      where: { name: data.collection },
    });

    if (!collection) {
      collection = await prisma.collection.create({
        data: {
          name: data.collection,
          slug: generateSlug(data.collection),
          description: `Beautiful ${data.collection.toLowerCase()} artwork collection`,
          status: 'ACTIVE',
        },
      });
    }

    // Create product
    const product = await prisma.product.create({
      data: {
        title: data.title,
        slug: data.slug,
        description: data.description,
        basePrice: 49.99, // Default base price
        collectionId: collection.id,
        status: 'ACTIVE',
        featured: false,
        stockQuantity: 100,
        metadata: {
          style: data.style,
          mood: data.mood,
          orientation: data.orientation,
          keywords: data.keywords,
        },
      },
    });

    // Create product image
    await prisma.productImage.create({
      data: {
        productId: product.id,
        imageUrl: data.imageUrl,
        altText: data.title,
        imageType: 'MAIN',
        displayOrder: 1,
        metadata: {
          colors: data.colors,
          dimensions: data.dimensions,
        },
      },
    });

    // Create default sizes (8x10, 12x16, 16x20, 24x36)
    const sizes = [
      { name: '8x10"', width: 8, height: 10, price: 0 },
      { name: '12x16"', width: 12, height: 16, price: 20 },
      { name: '16x20"', width: 16, height: 20, price: 40 },
      { name: '24x36"', width: 24, height: 36, price: 80 },
    ];

    for (const size of sizes) {
      await prisma.productSize.create({
        data: {
          productId: product.id,
          name: size.name,
          priceAdjustment: size.price,
          enabled: true,
          metadata: {
            width: size.width,
            height: size.height,
          },
        },
      });
    }

    // Create default materials (Canvas, Framed, Metal)
    const materials = [
      { name: 'Canvas', price: 0, description: 'Gallery-wrapped canvas' },
      { name: 'Framed Print', price: 30, description: 'Museum-quality frame' },
      { name: 'Metal Print', price: 50, description: 'HD metal print' },
    ];

    for (const material of materials) {
      await prisma.productMaterial.create({
        data: {
          productId: product.id,
          name: material.name,
          priceAdjustment: material.price,
          description: material.description,
          enabled: true,
        },
      });
    }

    logger.debug(`Created product: ${product.id}`);
    return product.id;
  } catch (error: any) {
    logger.error('Database insert failed:', error);
    throw error;
  }
}

/**
 * Generate URL-friendly slug
 */
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 100);
}

/**
 * Generate import report
 */
function generateReport(stats: ImportStats, artworks: ProcessedArtwork[]) {
  const duration = stats.endTime
    ? (stats.endTime.getTime() - stats.startTime.getTime()) / 1000
    : 0;

  logger.info('\n' + '='.repeat(60));
  logger.info('IMPORT REPORT');
  logger.info('='.repeat(60));

  logger.info(`\nTotal images found: ${stats.total}`);
  logger.info(`Successfully processed: ${stats.successful}`);
  logger.info(`Failed: ${stats.failed}`);
  logger.info(`Skipped: ${stats.skipped}`);
  logger.info(`Duration: ${duration.toFixed(2)}s`);

  if (stats.errors.length > 0) {
    logger.warning(`\nErrors (${stats.errors.length}):`);
    stats.errors.forEach((err) => {
      logger.error(`  - ${err.file}: ${err.error}`);
    });
  }

  // Save detailed report
  const reportPath = path.join(process.cwd(), 'temp', `import-report-${Date.now()}.json`);
  const report = {
    stats,
    artworks: artworks.map((a) => ({
      filename: a.filename,
      title: a.metadata.title,
      collection: a.metadata.suggestedCollection,
      productId: a.productId,
      s3Url: a.s3Url,
    })),
  };

  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  logger.info(`\nDetailed report saved to: ${reportPath}`);
}

// Run the script
main().catch((error) => {
  logger.error('Unhandled error:', error);
  process.exit(1);
});
