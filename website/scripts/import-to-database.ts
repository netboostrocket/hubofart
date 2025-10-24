#!/usr/bin/env ts-node
/**
 * Database Import Script
 * Imports 484 artworks with metadata into the database
 */

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

const METADATA_DIR = path.join(__dirname, '../../scripts/artwork-metadata');
const ARTWORK_BASE_URL = '/assets/artwork/originals'; // Relative to public

// Calculate base price based on file size (proxy for quality)
function calculateBasePrice(fileSizeKb: number): number {
  if (fileSizeKb > 5000) return 149;  // Large files
  if (fileSizeKb > 3000) return 119;  // Medium-large
  if (fileSizeKb > 2000) return 99;   // Medium
  return 79;  // Smaller files
}

// Generate unique slug from title
function generateSlug(title: string, index: number): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  // Add timestamp to ensure uniqueness
  const timestamp = Date.now().toString(36);
  return `${baseSlug}-${index}-${timestamp}`;
}

// Generate sizes based on orientation
function generateSizes(orientation: string) {
  const sizes = {
    portrait: [
      { name: '12"×16"', width: 12, height: 16, adjustment: 0 },
      { name: '16"×20"', width: 16, height: 20, adjustment: 20 },
      { name: '18"×24"', width: 18, height: 24, adjustment: 30 },
      { name: '24"×36"', width: 24, height: 36, adjustment: 50 },
    ],
    landscape: [
      { name: '16"×12"', width: 16, height: 12, adjustment: 0 },
      { name: '20"×16"', width: 20, height: 16, adjustment: 20 },
      { name: '24"×18"', width: 24, height: 18, adjustment: 30 },
      { name: '36"×24"', width: 36, height: 24, adjustment: 50 },
    ],
    square: [
      { name: '12"×12"', width: 12, height: 12, adjustment: 0 },
      { name: '16"×16"', width: 16, height: 16, adjustment: 15 },
      { name: '20"×20"', width: 20, height: 20, adjustment: 25 },
      { name: '24"×24"', width: 24, height: 24, adjustment: 40 },
    ],
  };

  return sizes[orientation as keyof typeof sizes] || sizes.square;
}

async function importArtwork() {
  console.log('🎨 Database Import Starting...');
  console.log('='.repeat(70));

  // Ensure "African Minimalist" collection exists
  let africanMinimalist = await prisma.collection.findFirst({
    where: { name: 'African Minimalist' }
  });

  if (!africanMinimalist) {
    console.log('📝 Creating missing "African Minimalist" collection...');
    africanMinimalist = await prisma.collection.create({
      data: {
        name: 'African Minimalist',
        slug: 'african-minimalist',
        description: 'Minimalist art inspired by African aesthetics, featuring clean lines, subtle textures, and cultural motifs',
        displayOrder: 5,
      }
    });
    console.log('✅ Collection created successfully\n');
  }

  // Clear existing products to avoid duplicates
  console.log('🗑️  Clearing existing products...');
  await prisma.productImage.deleteMany({});
  await prisma.productSize.deleteMany({});
  await prisma.product.deleteMany({});
  console.log('✅ Database cleared\n');

  // Get all collection IDs
  const collections = await prisma.collection.findMany();
  const collectionMap = new Map(collections.map(c => [c.name, c.id]));

  console.log(`📦 Found ${collections.length} collections in database`);

  // Get all metadata files
  const metadataFiles = fs.readdirSync(METADATA_DIR)
    .filter(f => f.endsWith('.json'));

  console.log(`📄 Found ${metadataFiles.length} metadata files`);
  console.log('');

  let imported = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < metadataFiles.length; i++) {
    const file = metadataFiles[i];

    try {
      // Read metadata
      const metadataPath = path.join(METADATA_DIR, file);
      const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));

      // Get collection ID
      const collectionId = collectionMap.get(metadata.collection);

      if (!collectionId) {
        console.log(`  ⚠️  Skipping ${file}: Collection "${metadata.collection}" not found`);
        skipped++;
        continue;
      }

      // Generate data
      const slug = generateSlug(metadata.title, i + 1);
      const basePrice = calculateBasePrice(metadata.file_size_kb);
      const imageUrl = `${ARTWORK_BASE_URL}/${metadata.filename}`;
      const sizes = generateSizes(metadata.orientation);

      // Create product
      await prisma.product.create({
        data: {
          title: metadata.title,
          description: metadata.description,
          slug: slug,
          collectionId: collectionId,
          orientation: metadata.orientation.charAt(0).toUpperCase() + metadata.orientation.slice(1),
          basePrice: basePrice,
          status: 'ACTIVE',
          aiGenerated: false,
          colorPalette: metadata.dominant_colors,
          tags: metadata.mood_tags.join(', '),
          featured: Math.random() > 0.9, // 10% featured
          bestseller: Math.random() > 0.95, // 5% bestseller
          images: {
            create: [
              {
                imageUrl: imageUrl,
                imageType: 'MAIN',
                displayOrder: 0,
                altText: metadata.title,
              }
            ]
          },
          sizes: {
            create: sizes.map((size, idx) => ({
              sizeName: size.name,
              widthInches: size.width,
              heightInches: size.height,
              priceAdjustment: size.adjustment,
              enabled: true,
            }))
          }
        }
      });

      imported++;

      if (imported % 50 === 0) {
        console.log(`  ✅ Imported ${imported}/${metadataFiles.length}...`);
      }

    } catch (error: any) {
      console.error(`  ❌ Error importing ${file}: ${error.message}`);
      errors++;
    }
  }

  console.log('');
  console.log('='.repeat(70));
  console.log('📊 Import Complete');
  console.log('='.repeat(70));
  console.log(`✅ Imported:  ${imported}`);
  console.log(`⚠️  Skipped:   ${skipped}`);
  console.log(`❌ Errors:    ${errors}`);
  console.log('');
  console.log(`🎨 Total products in database: ${imported}`);
}

// Run import
importArtwork()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
