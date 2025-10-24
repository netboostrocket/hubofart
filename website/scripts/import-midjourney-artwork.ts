import { PrismaClient } from '@prisma/client';
import { promises as fs } from 'fs';
import path from 'path';
import OpenAI from 'openai';
import sharp from 'sharp';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Selected images for import (diverse selection)
const SELECTED_IMAGES = [
  'Melanin_Magic_Digital_art_The_focus_of_the_piece_is_on_the_ri_4fc7beac-7a48-4090-84d7-1380ae224ac0_2.png',
  'Unity_in_Diversity_oil_on_canvas_an_inclusive_and_harmonious__432fded6-ca26-4482-b755-f0327596f077_2.png',
  'Charcoal_on_paper_The_drawing_is_a_minimalist_representation__70c3066d-7029-4a14-9ee6-fef53cdea100_2.png',
  'Oil_on_canvas_The_painting_is_an_abstract_representation_of_t_ca11506a-e3ab-4877-ace8-d07ba675ca46_0.png',
  'The_Beauty_of_Movement_Watercolor_painting_The_painting_depic_d11b2555-850d-437a-9bd7-e4f5e09d34f5_0.png',
  'The_Circle_of_Life_Pen_and_ink_drawing_The_drawing_features_a_f1ee30f4-00a7-4c0a-84e6-9fa8b2521fa3_3.png',
  'Oil_on_canvas_The_painting_is_a_representation_of_the_resilie_0fe10a7a-70c7-4dd2-8ab6-6d571d435d0c_1.png',
  'Unity_in_Diversity_oil_on_canvas_an_inclusive_and_harmonious__84491bfc-a51f-4507-a5c1-f1dcfb23b3f8_1.png',
  'Unity_in_Diversity_oil_on_canvas_an_inclusive_and_harmonious__2f1c40d1-07e1-4348-94d7-71de8b56910d_0.png',
  'Celebration_of_Life_oil_on_canvas_a_bright_and_bold_color_pal_209c9a60-5d72-4261-8d67-4d67795ef5d1_0.png',
  'Acrylic_on_canvas_The_painting_is_an_abstract_representation__3bea630a-d370-4fbb-b7ce-2c9470c972cb_0.png',
  'fully_detailed_paper_quilling_saint_bernard_dog_cartoon_like__9225872c-69df-4e85-a8e6-3fd801c785ec_3.png',
];

interface ArtworkMetadata {
  title: string;
  slug: string;
  description: string;
  collection: string;
  colors: string[];
  tags: string[];
  style: string;
  mood: string;
  basePrice: number;
}

async function generateMetadataWithAI(imageFilename: string, index: number): Promise<ArtworkMetadata> {
  // Extract description hints from filename
  const filenameHints = imageFilename
    .replace(/_/g, ' ')
    .replace(/\.png$/, '')
    .replace(/\s+/g, ' ')
    .substring(0, 200);

  console.log(`Generating AI metadata for: ${imageFilename.substring(0, 50)}...`);

  const prompt = `You are an art curator for a contemporary fine art gallery. Based on this artwork description hint: "${filenameHints}", generate metadata for this piece.

${index === 0 ? 'The title for this first piece MUST be "Crimson Awakening".' : ''}

Return a JSON object with this exact structure:
{
  "title": "An evocative, poetic title (2-4 words)",
  "description": "A compelling 150-180 word description focusing on visual elements, emotional impact, and artistic techniques. Emphasize how this would enhance interior spaces.",
  "collection": "One of: Abstract Dreams, Nature's Palette, Urban Vibes, Cultural Fusion, or Neo-Renaissance",
  "colors": ["dominant color hex", "secondary color hex", "accent color hex"],
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "style": "One of: abstract, contemporary, minimalist, cultural, expressionist",
  "mood": "One of: energetic, calm, bold, sophisticated, warm",
  "basePrice": A number between 79.99 and 149.99 based on perceived value
}

Make the title artistic and evocative. The description should sell the emotional and aesthetic value of the piece.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert art curator and copywriter. Always return valid JSON.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 600,
    });

    const content = completion.choices[0].message.content || '{}';
    const metadata = JSON.parse(content);

    // Generate slug from title
    metadata.slug = metadata.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    return metadata;
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback metadata
    return {
      title: index === 0 ? 'Crimson Awakening' : `Artwork ${index + 1}`,
      slug: index === 0 ? 'crimson-awakening' : `artwork-${index + 1}`,
      description: 'A stunning piece of contemporary art that brings sophistication and visual interest to any space.',
      collection: 'Abstract Dreams',
      colors: ['#FF5722', '#2C2C2C', '#C9A961'],
      tags: ['abstract', 'modern', 'bold'],
      style: 'abstract',
      mood: 'bold',
      basePrice: 89.99,
    };
  }
}

async function processImage(
  sourcePath: string,
  filename: string
): Promise<{ width: number; height: number; orientation: string }> {
  try {
    const image = sharp(sourcePath);
    const metadata = await image.metadata();

    const width = metadata.width || 2400;
    const height = metadata.height || 3000;

    // Determine orientation
    let orientation = 'portrait';
    const ratio = width / height;
    if (ratio > 1.5) orientation = 'panoramic';
    else if (ratio > 1.1) orientation = 'landscape';
    else if (ratio > 0.9 && ratio < 1.1) orientation = 'square';

    // Copy to public folder
    const publicDir = path.join(process.cwd(), 'public', 'artwork');
    await fs.mkdir(publicDir, { recursive: true });

    const destPath = path.join(publicDir, filename);
    await fs.copyFile(sourcePath, destPath);

    console.log(`✓ Copied image: ${filename}`);

    return { width, height, orientation };
  } catch (error) {
    console.error(`Error processing image ${filename}:`, error);
    return { width: 2400, height: 3000, orientation: 'portrait' };
  }
}

async function getOrCreateCollection(collectionName: string) {
  const slug = collectionName.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

  let collection = await prisma.collection.findUnique({
    where: { slug },
  });

  if (!collection) {
    collection = await prisma.collection.create({
      data: {
        name: collectionName,
        slug,
        description: `A curated collection of ${collectionName.toLowerCase()} featuring bold, contemporary pieces that make a statement.`,
        status: 'ACTIVE',
      },
    });
    console.log(`✓ Created collection: ${collectionName}`);
  }

  return collection;
}

async function createProduct(
  metadata: ArtworkMetadata,
  imageDimensions: { width: number; height: number; orientation: string },
  imageFilename: string
) {
  // Get or create collection
  const collection = await getOrCreateCollection(metadata.collection);

  // Create product
  const product = await prisma.product.create({
    data: {
      title: metadata.title,
      slug: metadata.slug,
      description: metadata.description,
      basePrice: metadata.basePrice.toString(),
      collectionId: collection.id,
      orientation: imageDimensions.orientation.toUpperCase() as any,
      status: 'ACTIVE',
      aiGenerated: false,
      featured: false,
      bestseller: false,
      colorPalette: {
        dominant: metadata.colors[0] || '#FF5722',
        secondary: metadata.colors[1] || '#2C2C2C',
        accent: metadata.colors[2] || '#C9A961',
      },
      tags: metadata.tags.join(', '),
      images: {
        create: [
          {
            imageUrl: `/artwork/${imageFilename}`,
            imageType: 'MAIN',
            altText: metadata.title,
            displayOrder: 1,
          },
        ],
      },
      sizes: {
        create: [
          {
            sizeName: '8x10"',
            widthInches: '8',
            heightInches: '10',
            priceAdjustment: '0',
            enabled: true,
          },
          {
            sizeName: '11x14"',
            widthInches: '11',
            heightInches: '14',
            priceAdjustment: '20',
            enabled: true,
          },
          {
            sizeName: '16x20"',
            widthInches: '16',
            heightInches: '20',
            priceAdjustment: '40',
            enabled: true,
          },
          {
            sizeName: '18x24"',
            widthInches: '18',
            heightInches: '24',
            priceAdjustment: '60',
            enabled: true,
          },
          {
            sizeName: '24x36"',
            widthInches: '24',
            heightInches: '36',
            priceAdjustment: '100',
            enabled: true,
          },
        ],
      },
    },
    include: {
      images: true,
      sizes: true,
      collection: true,
    },
  });

  console.log(`✓ Created product: ${product.title} (${product.slug})`);
  return product;
}

async function deleteOldProducts() {
  console.log('\n🗑️  Deleting old placeholder products...');

  const oldSlugs = [
    'sunset-harmony',
    'ocean-depths',
    'golden-hour',
    'forest-whisper',
    'city-lights',
    'midnight-sky',
    'rose-garden',
    'desert-sunrise',
  ];

  for (const slug of oldSlugs) {
    try {
      await prisma.product.delete({
        where: { slug },
      });
      console.log(`✓ Deleted: ${slug}`);
    } catch (error) {
      // Product might not exist, continue
    }
  }
}

async function main() {
  console.log('🎨 HubOfArt - Import Midjourney Artwork');
  console.log('========================================\n');

  // Check OpenAI API key
  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ ERROR: OPENAI_API_KEY not set in environment');
    console.log('Please add your OpenAI API key to .env file:');
    console.log('OPENAI_API_KEY=sk-your-key-here');
    process.exit(1);
  }

  const sourceDir = path.join(process.cwd(), '..', 'midjourney_session_2');

  // Check if source directory exists
  try {
    await fs.access(sourceDir);
  } catch (error) {
    console.error(`❌ ERROR: Source directory not found: ${sourceDir}`);
    process.exit(1);
  }

  console.log(`📁 Source: ${sourceDir}`);
  console.log(`📦 Selected ${SELECTED_IMAGES.length} images for import\n`);

  // Delete old placeholder products
  await deleteOldProducts();

  console.log('\n📸 Processing images...\n');

  // Process each image
  for (let i = 0; i < SELECTED_IMAGES.length; i++) {
    const filename = SELECTED_IMAGES[i];
    console.log(`\n[${i + 1}/${SELECTED_IMAGES.length}] Processing: ${filename.substring(0, 50)}...`);

    try {
      // Generate AI metadata
      const metadata = await generateMetadataWithAI(filename, i);

      // Process and copy image
      const sourcePath = path.join(sourceDir, filename);
      const imageDimensions = await processImage(sourcePath, filename);

      // Create product in database
      await createProduct(metadata, imageDimensions, filename);

      // Add delay to avoid rate limits
      if (i < SELECTED_IMAGES.length - 1) {
        console.log('⏳ Waiting 2 seconds before next API call...');
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error(`❌ Error processing ${filename}:`, error);
      console.log('Continuing with next image...\n');
    }
  }

  console.log('\n✅ Import complete!');
  console.log(`\n📊 Summary:`);
  console.log(`   - Processed ${SELECTED_IMAGES.length} images`);
  console.log(`   - Created products with AI-generated metadata`);
  console.log(`   - Images copied to /public/artwork/`);
  console.log(`\n🌐 Visit http://localhost:3000/products to see your new artwork!`);
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
