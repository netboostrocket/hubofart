import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateCollectionImages() {
  console.log('🎨 Updating collection images...\n');

  const updates = [
    {
      slug: 'neo-renaissance',
      imageUrl: '/images/neo-renaissance-banner.png',
      name: 'Neo-Renaissance'
    },
    {
      slug: 'urban-expressionism',
      imageUrl: '/images/urban-expressionism-banner.png',
      name: 'Urban Expressionism'
    },
    {
      slug: 'abstract-modernism',
      imageUrl: '/images/abstract-modernism-banner.png',
      name: 'Abstract Modernism'
    },
    {
      slug: 'cultural-fusion',
      imageUrl: '/images/cultural-fusion-banner.png',
      name: 'Cultural Fusion'
    },
    {
      slug: 'minimalist-statements',
      imageUrl: '/images/minimalist-statements-banner.png',
      name: 'Minimalist Statements'
    },
    {
      slug: 'african-minimalist',
      imageUrl: '/images/african-minimalist-banner.png',
      name: 'African Minimalist'
    },
    {
      slug: 'minimalist-contemplative',
      imageUrl: '/images/minimalist-contemplative-banner.png',
      name: 'Minimalist & Contemplative Abstract'
    }
  ];

  for (const update of updates) {
    try {
      const result = await prisma.collection.updateMany({
        where: { slug: update.slug },
        data: { imageUrl: update.imageUrl }
      });

      if (result.count > 0) {
        console.log(`✅ Updated ${update.name} → ${update.imageUrl}`);
      } else {
        console.log(`⚠️  Collection '${update.name}' (${update.slug}) not found in database`);
      }
    } catch (error) {
      console.error(`❌ Error updating ${update.name}:`, error);
    }
  }

  console.log('\n🎉 Collection image update complete!');
  await prisma.$disconnect();
}

updateCollectionImages()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
