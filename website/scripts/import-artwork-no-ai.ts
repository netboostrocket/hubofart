import { PrismaClient } from '@prisma/client';
import { promises as fs } from 'fs';
import path from 'path';
import sharp from 'sharp';

const prisma = new PrismaClient();

// Pre-defined artistic metadata for each artwork
const ARTWORK_DATA = [
  {
    filename: 'Melanin_Magic_Digital_art_The_focus_of_the_piece_is_on_the_ri_4fc7beac-7a48-4090-84d7-1380ae224ac0_2.png',
    title: 'Crimson Awakening',
    description: 'A powerful exploration of identity and strength through bold crimson tones and dynamic composition. This striking piece captures the essence of emergence and transformation, with rich textures that command attention in any space. The interplay of light and shadow creates depth and movement, inviting viewers into a narrative of resilience and beauty. Perfect for modern interiors seeking a statement piece that celebrates cultural richness and artistic innovation.',
    collection: 'Cultural Fusion',
    colors: ['#DC143C', '#8B0000', '#CD5C5C'],
    tags: ['bold', 'cultural', 'portrait', 'contemporary', 'powerful'],
    basePrice: 129.99,
  },
  {
    filename: 'Unity_in_Diversity_oil_on_canvas_an_inclusive_and_harmonious__432fded6-ca26-4482-b755-f0327596f077_2.png',
    title: 'Harmony in Contrast',
    description: 'An inclusive celebration of unity through harmonious color relationships and balanced composition. This piece speaks to the beauty found in diversity, using oil on canvas techniques to create rich, luminous layers. The warm and cool tones dance together in perfect equilibrium, symbolizing connection and mutual respect. An ideal addition to spaces that value both aesthetic sophistication and meaningful storytelling.',
    collection: 'Cultural Fusion',
    colors: ['#4A9B9B', '#FF6B35', '#F4E04D'],
    tags: ['harmony', 'inclusive', 'balanced', 'warm', 'contemporary'],
    basePrice: 119.99,
  },
  {
    filename: 'Charcoal_on_paper_The_drawing_is_a_minimalist_representation__70c3066d-7029-4a14-9ee6-fef53cdea100_2.png',
    title: 'Essence of Form',
    description: 'Minimalist charcoal work that strips away the unnecessary to reveal pure form and gesture. This contemplative piece demonstrates the power of restraint, where every mark carries weight and intention. The subtle gradations of gray create a meditative quality, offering visual rest in our overstimulated world. Perfect for refined spaces that appreciate the quiet sophistication of minimalist art and Japanese-inspired aesthetics.',
    collection: 'Abstract Dreams',
    colors: ['#2C2C2C', '#696969', '#D3D3D3'],
    tags: ['minimalist', 'charcoal', 'abstract', 'zen', 'contemporary'],
    basePrice: 94.99,
  },
  {
    filename: 'Oil_on_canvas_The_painting_is_an_abstract_representation_of_t_ca11506a-e3ab-4877-ace8-d07ba675ca46_0.png',
    title: 'Urban Pulse',
    description: 'An energetic abstract interpretation of city life, captured through bold brushstrokes and vibrant urban palette. This oil painting pulses with the rhythm of metropolitan energy, layering colors and textures to create visual dynamism. The composition suggests movement and flow, echoing the constant evolution of modern urban spaces. Ideal for contemporary lofts, office spaces, or any environment that celebrates bold, forward-thinking design.',
    collection: 'Urban Vibes',
    colors: ['#FF5722', '#1A237E', '#FFC107'],
    tags: ['urban', 'energetic', 'abstract', 'bold', 'modern'],
    basePrice: 139.99,
  },
  {
    filename: 'The_Beauty_of_Movement_Watercolor_painting_The_painting_depic_d11b2555-850d-437a-9bd7-e4f5e09d34f5_0.png',
    title: 'Fluid Grace',
    description: 'Watercolor mastery that captures the ethereal beauty of movement through flowing forms and delicate color transitions. This piece celebrates the organic grace found in dance, water, and natural rhythms. The transparent layers create luminosity and depth, while the spontaneous nature of watercolor adds an element of joyful unpredictability. A perfect choice for spaces seeking lightness, elegance, and a touch of poetic beauty.',
    collection: 'Nature\'s Palette',
    colors: ['#87CEEB', '#DDA0DD', '#F0E68C'],
    tags: ['watercolor', 'fluid', 'graceful', 'soft', 'organic'],
    basePrice: 109.99,
  },
  {
    filename: 'The_Circle_of_Life_Pen_and_ink_drawing_The_drawing_features_a_f1ee30f4-00a7-4c0a-84e6-9fa8b2521fa3_3.png',
    title: 'Eternal Cycle',
    description: 'Intricate pen and ink work exploring themes of continuity, growth, and transformation. This detailed drawing features symbolic imagery woven into circular compositions, representing the interconnected nature of existence. The precision of line work creates mesmerizing patterns that reward close viewing, while the overall composition maintains strong visual impact from a distance. Ideal for thoughtful spaces that appreciate narrative depth and technical excellence.',
    collection: 'Cultural Fusion',
    colors: ['#000000', '#8B4513', '#D2691E'],
    tags: ['symbolic', 'detailed', 'circular', 'meaningful', 'traditional'],
    basePrice: 99.99,
  },
  {
    filename: 'Oil_on_canvas_The_painting_is_a_representation_of_the_resilie_0fe10a7a-70c7-4dd2-8ab6-6d571d435d0c_1.png',
    title: 'Resilient Spirit',
    description: 'A powerful oil painting embodying strength, perseverance, and triumph over adversity. Rich, textured brushwork builds layers of meaning, while the color palette moves from darker foundations to luminous highlights, symbolizing emergence and growth. This piece resonates with anyone who values stories of resilience and the beauty found in overcoming challenges. A magnificent centerpiece for spaces that inspire and uplift.',
    collection: 'Neo-Renaissance',
    colors: ['#8B4513', '#CD853F', '#F4A460'],
    tags: ['powerful', 'textured', 'inspiring', 'bold', 'rich'],
    basePrice: 149.99,
  },
  {
    filename: 'Unity_in_Diversity_oil_on_canvas_an_inclusive_and_harmonious__84491bfc-a51f-4507-a5c1-f1dcfb23b3f8_1.png',
    title: 'Mosaic of Voices',
    description: 'A celebration of plurality and shared humanity through an inclusive visual language. This oil work weaves together diverse elements into a harmonious whole, demonstrating how individual uniqueness strengthens collective beauty. The painting technique creates rich surface interest, with colors and forms that each maintain their identity while contributing to the unified composition. Perfect for community spaces, progressive offices, or homes that value diversity.',
    collection: 'Cultural Fusion',
    colors: ['#FF6347', '#4682B4', '#FFD700'],
    tags: ['inclusive', 'diverse', 'harmonious', 'colorful', 'meaningful'],
    basePrice: 124.99,
  },
  {
    filename: 'Unity_in_Diversity_oil_on_canvas_an_inclusive_and_harmonious__2f1c40d1-07e1-4348-94d7-71de8b56910d_0.png',
    title: 'Collective Harmony',
    description: 'An artistic meditation on belonging and togetherness, rendered in rich oil colors that blend and interact while maintaining distinct identities. The composition balances individual expression with collaborative beauty, creating visual poetry about community and connection. The warm, inviting palette creates an atmosphere of welcome and openness. Ideal for gathering spaces, creative studios, or anywhere that celebrates human connection and shared experiences.',
    collection: 'Cultural Fusion',
    colors: ['#E9967A', '#20B2AA', '#DAA520'],
    tags: ['community', 'warm', 'welcoming', 'balanced', 'expressive'],
    basePrice: 114.99,
  },
  {
    filename: 'Celebration_of_Life_oil_on_canvas_a_bright_and_bold_color_pal_209c9a60-5d72-4261-8d67-4d67795ef5d1_0.png',
    title: 'Joyful Abundance',
    description: 'An exuberant celebration rendered in a bright, bold color palette that radiates positive energy. This oil painting captures the essence of joy, vitality, and life\'s most vibrant moments. The dynamic composition and saturated colors create an immediate emotional impact, uplifting spaces and spirits alike. The layered brushwork adds depth and movement, making this piece feel alive with possibility. Perfect for spaces that embrace optimism and creative energy.',
    collection: 'Abstract Dreams',
    colors: ['#FF1493', '#00CED1', '#FFD700'],
    tags: ['joyful', 'vibrant', 'energetic', 'colorful', 'uplifting'],
    basePrice: 134.99,
  },
  {
    filename: 'Acrylic_on_canvas_The_painting_is_an_abstract_representation__3bea630a-d370-4fbb-b7ce-2c9470c972cb_0.png',
    title: 'Chromatic Dreams',
    description: 'Abstract acrylic work that explores the emotional and psychological dimensions of color relationships. This piece creates a dreamlike atmosphere through layered washes and bold color blocking, inviting viewers into an imaginative space of possibility. The interplay between soft transitions and sharp edges creates visual rhythm and interest. A versatile piece that complements contemporary interiors while adding a touch of artistic sophistication and emotional depth.',
    collection: 'Abstract Dreams',
    colors: ['#9370DB', '#FF69B4', '#48D1CC'],
    tags: ['abstract', 'colorful', 'dreamy', 'layered', 'contemporary'],
    basePrice: 104.99,
  },
  {
    filename: 'fully_detailed_paper_quilling_saint_bernard_dog_cartoon_like__9225872c-69df-4e85-a8e6-3fd801c785ec_3.png',
    title: 'Gentle Guardian',
    description: 'A charming paper quilling artwork featuring intricate detail work and playful character. This piece demonstrates exceptional craftsmanship through the ancient art of paper rolling, creating dimensional texture and whimsical appeal. The careful attention to detail and warm color palette evoke feelings of comfort, loyalty, and joy. Perfect for family spaces, children\'s rooms, or anywhere seeking artwork that combines technical skill with heartwarming subject matter.',
    collection: 'Nature\'s Palette',
    colors: ['#D2691E', '#FFFFFF', '#8B4513'],
    tags: ['whimsical', 'detailed', 'textured', 'charming', 'unique'],
    basePrice: 89.99,
  },
];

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

    console.log(`✓ Copied image: ${filename.substring(0, 40)}...`);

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
    const descriptions: Record<string, string> = {
      'abstract-dreams': 'Bold, contemporary abstract works that push boundaries and ignite imagination.',
      'cultural-fusion': 'Powerful pieces celebrating diversity, heritage, and shared humanity.',
      'natures-palette': 'Organic beauty captured through natural forms, colors, and textures.',
      'urban-vibes': 'Dynamic energy of city life translated into bold visual statements.',
      'neo-renaissance': 'Classical themes reimagined through contemporary artistic vision.',
    };

    collection = await prisma.collection.create({
      data: {
        name: collectionName,
        slug,
        description: descriptions[slug] || `A curated collection of ${collectionName.toLowerCase()}.`,
        displayOrder: 1,
      },
    });
    console.log(`✓ Created collection: ${collectionName}`);
  }

  return collection;
}

async function createProduct(
  metadata: typeof ARTWORK_DATA[0],
  imageDimensions: { width: number; height: number; orientation: string }
) {
  const collection = await getOrCreateCollection(metadata.collection);

  const slug = metadata.title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();

  const product = await prisma.product.create({
    data: {
      title: metadata.title,
      slug,
      description: metadata.description,
      basePrice: metadata.basePrice.toString(),
      collectionId: collection.id,
      orientation: imageDimensions.orientation.toUpperCase() as any,
      status: 'ACTIVE',
      aiGenerated: false,
      featured: false,
      bestseller: false,
      colorPalette: {
        dominant: metadata.colors[0],
        secondary: metadata.colors[1] || metadata.colors[0],
        accent: metadata.colors[2] || metadata.colors[0],
      },
      tags: metadata.tags.join(', '),
      images: {
        create: [
          {
            imageUrl: `/artwork/${metadata.filename}`,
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

  const sourceDir = path.join(process.cwd(), '..', 'midjourney_session_2');

  // Check if source directory exists
  try {
    await fs.access(sourceDir);
  } catch (error) {
    console.error(`❌ ERROR: Source directory not found: ${sourceDir}`);
    process.exit(1);
  }

  console.log(`📁 Source: ${sourceDir}`);
  console.log(`📦 Importing ${ARTWORK_DATA.length} artworks\n`);

  // Delete old placeholder products
  await deleteOldProducts();

  console.log('\n📸 Processing images...\n');

  let successCount = 0;

  // Process each artwork
  for (let i = 0; i < ARTWORK_DATA.length; i++) {
    const artwork = ARTWORK_DATA[i];
    console.log(`\n[${i + 1}/${ARTWORK_DATA.length}] ${artwork.title}`);

    try {
      // Process and copy image
      const sourcePath = path.join(sourceDir, artwork.filename);
      const imageDimensions = await processImage(sourcePath, artwork.filename);

      // Create product in database
      await createProduct(artwork, imageDimensions);

      successCount++;
    } catch (error) {
      console.error(`❌ Error processing ${artwork.title}:`, error);
      console.log('Continuing with next artwork...\n');
    }
  }

  console.log('\n✅ Import complete!');
  console.log(`\n📊 Summary:`);
  console.log(`   - Successfully imported ${successCount}/${ARTWORK_DATA.length} artworks`);
  console.log(`   - Images copied to /public/artwork/`);
  console.log(`   - Products created in database`);
  console.log(`\n🌐 Visit http://localhost:3000/products to see your new artwork!`);
  console.log(`🎨 "Crimson Awakening" is now available at: http://localhost:3000/products/crimson-awakening`);
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
