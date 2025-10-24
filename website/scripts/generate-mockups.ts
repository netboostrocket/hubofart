/**
 * Automated Mockup Generation Script
 *
 * Generates realistic room mockups for all products in the database:
 * - Fetches products from database
 * - Downloads artwork images
 * - Generates 3-5 mockups per artwork using different room templates
 * - Uploads mockups to AWS S3
 * - Creates ProductImage records for mockups
 * - Generates detailed report
 *
 * Usage:
 *   npx tsx scripts/generate-mockups.ts
 *   npx tsx scripts/generate-mockups.ts --dry-run
 *   npx tsx scripts/generate-mockups.ts --limit 10
 *   npx tsx scripts/generate-mockups.ts --product-id=clx123456
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { PrismaClient } from '@prisma/client';
import Logger from './utils/logger';
import MockupGenerator from './utils/mockup-generator';
import S3Helper from './utils/s3-helper';
import { ROOM_TEMPLATES, getRandomTemplates, RoomTemplate } from './utils/room-templates';

// Initialize
const prisma = new PrismaClient();
const logger = new Logger(process.env.DEBUG === 'true');
const mockupGenerator = new MockupGenerator(logger);
const s3Helper = new S3Helper(logger);

// Configuration
const TEMP_ARTWORK_FOLDER = path.join(process.cwd(), 'temp', 'artwork');
const TEMP_MOCKUP_FOLDER = path.join(process.cwd(), 'temp', 'mockups');
const MOCKUPS_PER_PRODUCT = 4; // Generate 4 mockups per artwork

// Parse command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run');
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const limit = limitArg ? parseInt(limitArg.split('=')[1]) : undefined;
const productIdArg = args.find((arg) => arg.startsWith('--product-id='));
const productId = productIdArg ? productIdArg.split('=')[1] : undefined;

interface MockupStats {
  total: number;
  successful: number;
  failed: number;
  mockupsGenerated: number;
  startTime: Date;
  endTime?: Date;
  errors: Array<{ product: string; error: string }>;
}

interface ProcessedProduct {
  productId: string;
  title: string;
  slug: string;
  mockups: Array<{
    template: string;
    s3Url: string;
    imageId?: string;
  }>;
}

/**
 * Main function
 */
async function main() {
  logger.info('🎨 Automated Mockup Generation Script');
  logger.info('======================================\n');

  if (isDryRun) {
    logger.warning('Running in DRY RUN mode - no database/S3 changes will be made\n');
  }

  if (limit) {
    logger.info(`Limiting to ${limit} products\n`);
  }

  if (productId) {
    logger.info(`Processing single product: ${productId}\n`);
  }

  const stats: MockupStats = {
    total: 0,
    successful: 0,
    failed: 0,
    mockupsGenerated: 0,
    startTime: new Date(),
    errors: [],
  };

  try {
    // Step 1: Create temp folders
    ensureTempFolders();

    // Step 2: Fetch products from database
    const products = await fetchProducts();
    stats.total = products.length;

    logger.info(`Found ${products.length} products to process\n`);

    if (products.length === 0) {
      logger.warning('No products found. Run the artwork import script first.');
      return;
    }

    // Step 3: Process each product
    const processedProducts: ProcessedProduct[] = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      logger.info(`\n[${i + 1}/${products.length}] ${product.title}`);
      logger.info('━'.repeat(60));

      try {
        const processed = await processProduct(product);
        processedProducts.push(processed);
        stats.successful++;
        stats.mockupsGenerated += processed.mockups.length;

        logger.success(`✓ Generated ${processed.mockups.length} mockups`);
      } catch (error: any) {
        stats.failed++;
        stats.errors.push({ product: product.title, error: error.message });
        logger.error(`✗ Failed to process ${product.title}:`, error.message);
      }
    }

    // Step 4: Generate report
    stats.endTime = new Date();
    generateReport(stats, processedProducts);

    logger.success(`\n✓ Mockup generation complete!`);
    logger.info(`Products processed: ${stats.successful}/${stats.total}`);
    logger.info(`Mockups generated: ${stats.mockupsGenerated}`);
  } catch (error: any) {
    logger.error('Mockup generation failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

/**
 * Ensure temp folders exist
 */
function ensureTempFolders() {
  [TEMP_ARTWORK_FOLDER, TEMP_MOCKUP_FOLDER].forEach((folder) => {
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
  });
}

/**
 * Fetch products from database
 */
async function fetchProducts() {
  logger.info('Fetching products from database...');

  const where: any = {
    status: 'ACTIVE',
  };

  if (productId) {
    where.id = productId;
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      images: {
        where: { imageType: 'MAIN' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  // Filter out products without main images
  const productsWithImages = products.filter((p) => p.images.length > 0);

  logger.info(`  Found ${productsWithImages.length} products with images`);

  return productsWithImages;
}

/**
 * Process a single product
 */
async function processProduct(product: any): Promise<ProcessedProduct> {
  const mainImage = product.images[0];
  const imageUrl = mainImage.imageUrl;

  // Step 1: Download artwork image
  logger.info('  → Downloading artwork...');
  const artworkPath = await downloadImage(imageUrl, product.slug);

  // Step 2: Select random room templates
  logger.info('  → Selecting room templates...');
  const templates = getRandomTemplates(MOCKUPS_PER_PRODUCT);

  // Step 3: Generate mockups
  logger.info(`  → Generating ${templates.length} mockups...`);
  const mockupResults = await mockupGenerator.generateMultipleMockups(
    artworkPath,
    templates,
    TEMP_MOCKUP_FOLDER,
    product.slug
  );

  // Step 4: Upload mockups to S3 and create database records
  const mockups: ProcessedProduct['mockups'] = [];

  for (const mockupResult of mockupResults) {
    let s3Url = '';
    let imageId: string | undefined;

    if (!isDryRun) {
      // Upload to S3
      logger.info(`  → Uploading ${path.basename(mockupResult.outputPath)}...`);
      const s3Key = s3Helper.generateMockupKey(product.slug, mockupResult.template);
      s3Url = await s3Helper.uploadFile(mockupResult.outputPath, s3Key, 'image/webp');

      // Create database record
      const templateInfo = ROOM_TEMPLATES.find((t) => t.id === mockupResult.template);
      const productImage = await prisma.productImage.create({
        data: {
          productId: product.id,
          imageUrl: s3Url,
          altText: `${product.title} - ${templateInfo?.name || 'Room Mockup'}`,
          imageType: 'MOCKUP',
          displayOrder: 10, // Mockups come after main images
          metadata: {
            template: mockupResult.template,
            width: mockupResult.width,
            height: mockupResult.height,
            fileSize: mockupResult.fileSize,
          },
        },
      });

      imageId = productImage.id;
    } else {
      s3Url = `https://example.com/${product.slug}-${mockupResult.template}.webp`;
    }

    mockups.push({
      template: mockupResult.template,
      s3Url,
      imageId,
    });

    // Clean up temporary mockup file
    fs.unlinkSync(mockupResult.outputPath);
  }

  // Clean up temporary artwork file
  fs.unlinkSync(artworkPath);

  return {
    productId: product.id,
    title: product.title,
    slug: product.slug,
    mockups,
  };
}

/**
 * Download image from URL
 */
async function downloadImage(url: string, filename: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const outputPath = path.join(TEMP_ARTWORK_FOLDER, `${filename}.jpg`);

    // If it's a local file path, just copy it
    if (fs.existsSync(url)) {
      fs.copyFileSync(url, outputPath);
      resolve(outputPath);
      return;
    }

    // Download from URL
    const file = fs.createWriteStream(outputPath);

    https
      .get(url, (response) => {
        response.pipe(file);

        file.on('finish', () => {
          file.close();
          resolve(outputPath);
        });
      })
      .on('error', (error) => {
        fs.unlinkSync(outputPath);
        reject(error);
      });
  });
}

/**
 * Generate report
 */
function generateReport(stats: MockupStats, products: ProcessedProduct[]) {
  const duration = stats.endTime
    ? (stats.endTime.getTime() - stats.startTime.getTime()) / 1000
    : 0;

  logger.info('\n' + '='.repeat(60));
  logger.info('MOCKUP GENERATION REPORT');
  logger.info('='.repeat(60));

  logger.info(`\nProducts processed: ${stats.successful}/${stats.total}`);
  logger.info(`Mockups generated: ${stats.mockupsGenerated}`);
  logger.info(`Failed: ${stats.failed}`);
  logger.info(`Duration: ${duration.toFixed(2)}s`);
  logger.info(`Average: ${(duration / stats.total).toFixed(2)}s per product`);

  if (stats.errors.length > 0) {
    logger.warning(`\nErrors (${stats.errors.length}):`);
    stats.errors.forEach((err) => {
      logger.error(`  - ${err.product}: ${err.error}`);
    });
  }

  // Room template distribution
  const templateCounts: Record<string, number> = {};
  products.forEach((product) => {
    product.mockups.forEach((mockup) => {
      templateCounts[mockup.template] = (templateCounts[mockup.template] || 0) + 1;
    });
  });

  logger.info('\nTemplate Distribution:');
  Object.entries(templateCounts)
    .sort((a, b) => b[1] - a[1])
    .forEach(([template, count]) => {
      const templateInfo = ROOM_TEMPLATES.find((t) => t.id === template);
      logger.info(`  ${templateInfo?.name || template}: ${count}`);
    });

  // Save detailed report
  const reportPath = path.join(
    process.cwd(),
    'temp',
    `mockup-report-${Date.now()}.json`
  );
  const report = {
    stats,
    products: products.map((p) => ({
      productId: p.productId,
      title: p.title,
      mockupCount: p.mockups.length,
      mockups: p.mockups,
    })),
    templateDistribution: templateCounts,
  };

  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  logger.info(`\nDetailed report saved to: ${reportPath}`);
}

// Run the script
main().catch((error) => {
  logger.error('Unhandled error:', error);
  process.exit(1);
});
