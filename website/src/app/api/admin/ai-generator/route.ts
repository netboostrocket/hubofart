import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import fs from 'fs';
import path from 'path';
import { writeFile } from 'fs/promises';
import Logger from '@/scripts/utils/logger';
import ColorExtractor from '@/scripts/utils/color-extractor';
import OpenAIHelper from '@/scripts/utils/openai-helper';
import S3Helper from '@/scripts/utils/s3-helper';

const logger = new Logger();
const colorExtractor = new ColorExtractor(logger);
const openaiHelper = new OpenAIHelper(logger);
const s3Helper = new S3Helper(logger);

const TEMP_UPLOAD_FOLDER = path.join(process.cwd(), 'temp', 'uploads');

// Ensure temp folder exists
if (!fs.existsSync(TEMP_UPLOAD_FOLDER)) {
  fs.mkdirSync(TEMP_UPLOAD_FOLDER, { recursive: true });
}

/**
 * POST /api/admin/ai-generator
 * Upload and process artwork with AI
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication and admin role
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 });
    }

    // Parse form data
    const formData = await request.formData();
    const imageFile = formData.get('image') as File;

    if (!imageFile) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(imageFile.type)) {
      return NextResponse.json({ error: 'Invalid file type. Use JPG, PNG, or WebP' }, { status: 400 });
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (imageFile.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Maximum size is 10MB' }, { status: 400 });
    }

    logger.info(`Processing artwork upload: ${imageFile.name}`);

    // Step 1: Save file temporarily
    const timestamp = Date.now();
    const filename = `${timestamp}-${imageFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const tempPath = path.join(TEMP_UPLOAD_FOLDER, filename);

    const bytes = await imageFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(tempPath, buffer);

    logger.info('File saved temporarily');

    // Step 2: Extract colors
    logger.info('Extracting color palette...');
    const colors = await colorExtractor.extractColors(tempPath);

    // Step 3: Get dimensions and orientation
    logger.info('Analyzing image properties...');
    const dimensions = await colorExtractor.getImageDimensions(tempPath);
    const orientation = await colorExtractor.getOrientation(tempPath);

    // Step 4: Generate AI metadata
    logger.info('Generating AI metadata...');
    const metadata = await openaiHelper.analyzeArtwork(tempPath, {
      dominant: colors.dominant,
      vibrant: colors.vibrant,
    });

    // Step 5: Generate slug
    const slug = generateSlug(metadata.title);

    // Check if slug already exists and make it unique
    const existingProduct = await prisma.product.findUnique({
      where: { slug },
    });

    const finalSlug = existingProduct ? `${slug}-${timestamp}` : slug;

    // Step 6: Optimize image
    logger.info('Optimizing image...');
    const optimizedFilename = `${finalSlug}.webp`;
    const optimizedPath = path.join(TEMP_UPLOAD_FOLDER, optimizedFilename);
    await colorExtractor.optimizeImage(tempPath, optimizedPath, 2400);

    // Step 7: Upload to S3
    logger.info('Uploading to S3...');
    const s3Key = s3Helper.generateArtworkKey(optimizedFilename, 'optimized');
    const s3Url = await s3Helper.uploadFile(optimizedPath, s3Key, 'image/webp');

    // Step 8: Find or create collection
    logger.info('Finding/creating collection...');
    let collection = await prisma.collection.findFirst({
      where: { name: metadata.suggestedCollection },
    });

    if (!collection) {
      collection = await prisma.collection.create({
        data: {
          name: metadata.suggestedCollection,
          slug: generateSlug(metadata.suggestedCollection),
          description: `Beautiful ${metadata.suggestedCollection.toLowerCase()} artwork collection`,
          status: 'ACTIVE',
        },
      });
    }

    // Step 9: Create product
    logger.info('Creating product...');
    const product = await prisma.product.create({
      data: {
        title: metadata.title,
        slug: finalSlug,
        description: metadata.description,
        basePrice: 49.99,
        collectionId: collection.id,
        status: 'ACTIVE',
        aiGenerated: true,
        featured: false,
        tags: metadata.keywords,
        colorPalette: {
          dominant: colors.dominant,
          vibrant: colors.vibrant,
          lightVibrant: colors.lightVibrant,
          darkVibrant: colors.darkVibrant,
          muted: colors.muted,
        },
        style: metadata.artisticStyle,
        orientation,
      },
    });

    // Step 10: Create product image
    await prisma.productImage.create({
      data: {
        productId: product.id,
        imageUrl: s3Url,
        altText: metadata.title,
        imageType: 'MAIN',
        displayOrder: 1,
        metadata: {
          colors,
          dimensions,
        },
      },
    });

    // Step 11: Create default sizes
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
          sizeName: size.name,
          widthInches: size.width,
          heightInches: size.height,
          priceAdjustment: size.price,
          enabled: true,
        },
      });
    }

    // Clean up temporary files
    fs.unlinkSync(tempPath);
    fs.unlinkSync(optimizedPath);

    logger.success(`Product created successfully: ${product.id}`);

    return NextResponse.json({
      message: 'Product created successfully',
      product: {
        id: product.id,
        title: metadata.title,
        description: metadata.description,
        collection: metadata.suggestedCollection,
        slug: finalSlug,
        productId: product.id,
      },
    });
  } catch (error: any) {
    logger.error('AI Generator error:', error);

    return NextResponse.json(
      {
        error: 'Failed to process artwork',
        details: error.message,
      },
      { status: 500 }
    );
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
