import { PrismaClient } from '@prisma/client';
import { writeFileSync } from 'fs';
import { join } from 'path';

const prisma = new PrismaClient();

// Generate simple colored PNG using base64
function generateColoredPNG(color: string, name: string): string {
  const width = 800;
  const height = 1000;

  // Create a simple SVG
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad${name}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
          <stop offset="100%" style="stop-color:${adjustColor(color, -30)};stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#grad${name})"/>
      <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="48" fill="white" text-anchor="middle" dy=".3em">${name}</text>
    </svg>
  `;

  return svg;
}

function adjustColor(color: string, amount: number): string {
  // Simple color adjustment
  const num = parseInt(color.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

async function main() {
  console.log('🎨 Creating sample products with images...\n');

  // First, create or get collections
  const collections = await Promise.all([
    prisma.collection.upsert({
      where: { slug: 'abstract-dreams' },
      update: {},
      create: {
        name: 'Abstract Dreams',
        slug: 'abstract-dreams',
        description: 'Bold, modern abstract artwork',
        displayOrder: 1,
      },
    }),
    prisma.collection.upsert({
      where: { slug: 'natures-palette' },
      update: {},
      create: {
        name: "Nature's Palette",
        slug: 'natures-palette',
        description: 'Inspired by the natural world',
        displayOrder: 2,
      },
    }),
    prisma.collection.upsert({
      where: { slug: 'urban-vibes' },
      update: {},
      create: {
        name: 'Urban Vibes',
        slug: 'urban-vibes',
        description: 'Contemporary city-inspired art',
        displayOrder: 3,
      },
    }),
  ]);

  console.log('✓ Created 3 collections');

  // Sample products data
  const sampleProducts = [
    {
      title: 'Sunset Harmony',
      slug: 'sunset-harmony',
      description: 'A breathtaking blend of warm oranges and soft purples capturing the essence of a perfect sunset. This abstract piece brings warmth and tranquility to any space.',
      collection: collections[0],
      basePrice: 89.99,
      color: '#FF6B35',
      tags: 'abstract, sunset, warm, orange, purple',
    },
    {
      title: 'Ocean Depths',
      slug: 'ocean-depths',
      description: 'Dive into the mysterious beauty of the deep blue sea. Cool tones of blue and teal create a calming, meditative atmosphere perfect for modern interiors.',
      collection: collections[1],
      basePrice: 79.99,
      color: '#4A9B9B',
      tags: 'nature, ocean, blue, calm, water',
    },
    {
      title: 'Golden Hour',
      slug: 'golden-hour',
      description: 'Capture the magic of golden hour with this stunning composition. Rich golds and warm yellows illuminate your space with sophisticated elegance.',
      collection: collections[0],
      basePrice: 99.99,
      color: '#C9A961',
      tags: 'abstract, gold, warm, luxury, sunset',
    },
    {
      title: 'Forest Whisper',
      slug: 'forest-whisper',
      description: 'Experience the serene beauty of an ancient forest. Deep greens and earthy tones bring nature indoors, creating a peaceful sanctuary.',
      collection: collections[1],
      basePrice: 84.99,
      color: '#2E7D32',
      tags: 'nature, forest, green, calm, organic',
    },
    {
      title: 'City Lights',
      slug: 'city-lights',
      description: 'The electric energy of urban nightlife captured in bold strokes. Vibrant colors and dynamic composition perfect for contemporary spaces.',
      collection: collections[2],
      basePrice: 94.99,
      color: '#FF5722',
      tags: 'urban, city, vibrant, modern, energetic',
    },
    {
      title: 'Midnight Sky',
      slug: 'midnight-sky',
      description: 'A mesmerizing interpretation of the night sky. Deep navy blues with hints of silver create a sophisticated and calming presence.',
      collection: collections[0],
      basePrice: 89.99,
      color: '#1A237E',
      tags: 'abstract, night, blue, stars, calm',
    },
    {
      title: 'Rose Garden',
      slug: 'rose-garden',
      description: 'Soft pinks and romantic hues inspired by blooming rose gardens. This feminine piece adds elegance and charm to any room.',
      collection: collections[1],
      basePrice: 79.99,
      color: '#E91E63',
      tags: 'nature, floral, pink, romantic, soft',
    },
    {
      title: 'Desert Sunrise',
      slug: 'desert-sunrise',
      description: 'The raw beauty of desert landscapes at dawn. Warm terracotta and sandy tones create an earthy, grounding atmosphere.',
      collection: collections[0],
      basePrice: 84.99,
      color: '#D84315',
      tags: 'abstract, desert, warm, earth, sunrise',
    },
  ];

  // Create products with images
  for (const productData of sampleProducts) {
    console.log(`\nCreating product: ${productData.title}...`);

    // Generate SVG image
    const svg = generateColoredPNG(productData.color, productData.title);
    const imagePath = join(process.cwd(), 'public', 'sample-artwork', `${productData.slug}.svg`);
    writeFileSync(imagePath, svg);
    console.log(`  ✓ Generated image: ${productData.slug}.svg`);

    // Create product
    const product = await prisma.product.create({
      data: {
        title: productData.title,
        slug: productData.slug,
        description: productData.description + '\n\nAll prints are produced using premium archival inks on museum-quality paper. Each piece is carefully inspected before shipping to ensure the highest quality.',
        basePrice: productData.basePrice,
        status: 'ACTIVE',
        collectionId: productData.collection.id,
        orientation: 'PORTRAIT',
        tags: productData.tags,
        colorPalette: {
          dominant: productData.color,
        },
        images: {
          create: [
            {
              imageUrl: `/sample-artwork/${productData.slug}.svg`,
              imageType: 'MAIN',
              altText: productData.title,
              displayOrder: 1,
            },
          ],
        },
        sizes: {
          create: [
            {
              sizeName: '8x10"',
              widthInches: 8,
              heightInches: 10,
              priceAdjustment: 0,
              enabled: true,
            },
            {
              sizeName: '11x14"',
              widthInches: 11,
              heightInches: 14,
              priceAdjustment: 20,
              enabled: true,
            },
            {
              sizeName: '16x20"',
              widthInches: 16,
              heightInches: 20,
              priceAdjustment: 40,
              enabled: true,
            },
            {
              sizeName: '18x24"',
              widthInches: 18,
              heightInches: 24,
              priceAdjustment: 60,
              enabled: true,
            },
            {
              sizeName: '24x36"',
              widthInches: 24,
              heightInches: 36,
              priceAdjustment: 100,
              enabled: true,
            },
          ],
        },
      },
    });

    console.log(`  ✓ Created product ID: ${product.id}`);
  }

  console.log('\n🎉 Successfully created 8 sample products with images!\n');
  console.log('You can now:');
  console.log('  - Visit http://localhost:3000/products to see them');
  console.log('  - Browse collections');
  console.log('  - Add items to cart');
  console.log('  - Test the wishlist feature\n');
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
