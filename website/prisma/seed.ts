import { PrismaClient, ProductStatus, ReviewStatus, SubscriberStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@hubofart.com' },
    update: {},
    create: {
      email: 'admin@hubofart.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
    },
  });
  console.log('✅ Created admin user');

  // Create test customer
  const customerPassword = await bcrypt.hash('customer123', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@example.com' },
    update: {},
    create: {
      email: 'customer@example.com',
      passwordHash: customerPassword,
      firstName: 'John',
      lastName: 'Doe',
      phone: '+1 (555) 123-4567',
      role: 'CUSTOMER',
    },
  });
  console.log('✅ Created test customer');

  // Create wishlist for customer
  await prisma.wishlist.upsert({
    where: { id: 'default-wishlist' },
    update: {},
    create: {
      id: 'default-wishlist',
      userId: customer.id,
      name: 'My Wishlist',
    },
  });

  // Create referral code for customer
  await prisma.referralCode.upsert({
    where: { code: 'JOHN_REFER' },
    update: {},
    create: {
      userId: customer.id,
      code: 'JOHN_REFER',
    },
  });

  // Create Collections
  const collections = [
    {
      name: 'Neo-Renaissance',
      slug: 'neo-renaissance',
      description: 'Classical artistry reimagined for the modern era. Bold brushstrokes meet timeless composition in this stunning collection that bridges centuries of artistic evolution.',
      imageUrl: '/images/neo-renaissance-banner.png',
      displayOrder: 1,
    },
    {
      name: 'Urban Expressionism',
      slug: 'urban-expressionism',
      description: 'Raw energy captured on canvas. This collection celebrates the pulse of city life through vibrant colors and dynamic compositions inspired by metropolitan architecture.',
      imageUrl: '/images/urban-expressionism-banner.png',
      displayOrder: 2,
    },
    {
      name: 'Abstract Modernism',
      slug: 'abstract-modernism',
      description: 'Where form meets emotion. Explore non-representational art that challenges perception and invites personal interpretation through color, shape, and movement.',
      imageUrl: '/images/abstract-modernism-banner.png',
      displayOrder: 3,
    },
    {
      name: 'Cultural Fusion',
      slug: 'cultural-fusion',
      description: 'A celebration of global artistic traditions merged into contemporary masterpieces. Each piece tells a story of cultural heritage reimagined for today.',
      imageUrl: '/images/cultural-fusion-banner.png',
      displayOrder: 4,
    },
    {
      name: 'Minimalist Statements',
      slug: 'minimalist-statements',
      description: 'Less is more. Clean lines, subtle palettes, and purposeful negative space create powerful statements that bring sophistication to any environment.',
      imageUrl: '/images/minimalist-statements-banner.png',
      displayOrder: 5,
    },
  ];

  const createdCollections = await Promise.all(
    collections.map((collection) =>
      prisma.collection.upsert({
        where: { slug: collection.slug },
        update: {},
        create: collection,
      })
    )
  );
  console.log(`✅ Created ${createdCollections.length} collections`);

  // Create Products
  const products = [
    {
      title: 'Crimson Awakening',
      slug: 'crimson-awakening',
      description: 'A powerful exploration of passion and energy through bold red and orange tones. This piece captures the moment when emotion transforms into visual poetry, with sweeping brushstrokes that seem to dance across the canvas. Inspired by the techniques of the old masters while maintaining a distinctly contemporary voice, this artwork brings warmth and vitality to living spaces. Perfect for dining rooms or entryways where you want to make a memorable first impression. The rich color palette complements both modern and traditional interiors. Created and signed by the HubOfArt Collective.',
      collectionId: createdCollections[0].id, // Neo-Renaissance
      style: 'Abstract',
      orientation: 'Landscape',
      basePrice: 89,
      status: ProductStatus.ACTIVE,
      featured: true,
      bestseller: true,
      colorPalette: ['#E63946', '#F77F00', '#FCBF49', '#D62828', '#9B2226'],
      tags: 'red, abstract, bold, contemporary, energetic',
    },
    {
      title: 'Urban Pulse',
      slug: 'urban-pulse',
      description: 'The heartbeat of the city captured in geometric forms and industrial hues. This striking piece draws inspiration from architectural blueprints and metropolitan skylines, transforming concrete and steel into an artistic narrative. Cool grays and blues create a sophisticated atmosphere while dynamic composition keeps the eye moving. Ideal for modern offices, lofts, or contemporary living rooms where you want to celebrate urban sophistication. The structured yet expressive style reflects the organized chaos of city life. Created and signed by the HubOfArt Collective.',
      collectionId: createdCollections[1].id, // Urban Expressionism
      style: 'Geometric',
      orientation: 'Portrait',
      basePrice: 95,
      status: ProductStatus.ACTIVE,
      featured: true,
      colorPalette: ['#2C3E50', '#34495E', '#7F8C8D', '#95A5A6', '#BDC3C7'],
      tags: 'urban, geometric, modern, blue, sophisticated',
    },
    {
      title: 'Ethereal Horizons',
      slug: 'ethereal-horizons',
      description: 'Soft pastels merge and blend in this dreamlike landscape interpretation. This piece invites contemplation through gentle color transitions and atmospheric depth. Drawing from impressionist techniques while embracing modern abstraction, it creates a sense of infinite possibility and peaceful meditation. Perfect for bedrooms or quiet reading spaces where tranquility is paramount. The subtle palette works beautifully in minimalist or Scandinavian-inspired interiors. Created and signed by the HubOfArt Collective.',
      collectionId: createdCollections[2].id, // Abstract Modernism
      style: 'Abstract',
      orientation: 'Landscape',
      basePrice: 85,
      status: ProductStatus.ACTIVE,
      colorPalette: ['#E8F4F8', '#B8D4E3', '#A8C8DC', '#98BCD4', '#88B0CC'],
      tags: 'pastel, calming, abstract, soft, peaceful',
    },
    {
      title: 'Geometric Dreams',
      slug: 'geometric-dreams',
      description: 'Precision meets imagination in this bold composition of intersecting shapes and vibrant colors. Each geometric element tells part of a larger story about balance, harmony, and visual rhythm. Influenced by mid-century modern design and contemporary color theory, this piece serves as both art and conversation starter. Excellent for creative workspaces, playrooms, or any area that celebrates bold design choices. The strong visual structure makes it a natural focal point. Created and signed by the HubOfArt Collective.',
      collectionId: createdCollections[2].id, // Abstract Modernism
      style: 'Geometric',
      orientation: 'Square',
      basePrice: 92,
      status: ProductStatus.ACTIVE,
      featured: true,
      bestseller: true,
      colorPalette: ['#264653', '#2A9D8F', '#E9C46A', '#F4A261', '#E76F51'],
      tags: 'geometric, colorful, modern, bold, playful',
    },
    {
      title: 'Cultural Tapestry',
      slug: 'cultural-tapestry',
      description: 'A vibrant celebration of global artistic traditions woven into a contemporary masterpiece. Intricate patterns and symbolic elements from various cultures merge seamlessly, creating a visual narrative of interconnectedness. Rich jewel tones and metallic accents add depth and luxury. This piece honors heritage while looking toward the future, making it perfect for eclectic or globally-inspired interiors. Ideal for entryways or living rooms where cultural appreciation meets artistic sophistication. Created and signed by the HubOfArt Collective.',
      collectionId: createdCollections[3].id, // Cultural Fusion
      style: 'Cultural',
      orientation: 'Portrait',
      basePrice: 110,
      status: ProductStatus.ACTIVE,
      featured: true,
      colorPalette: ['#6A040F', '#9D0208', '#D00000', '#DC2F02', '#E85D04'],
      tags: 'cultural, vibrant, ornate, rich, heritage',
    },
    {
      title: 'Monochrome Zen',
      slug: 'monochrome-zen',
      description: 'The power of simplicity revealed through careful balance of black, white, and gray. This minimalist composition proves that restraint can be more impactful than excess. Clean lines and deliberate negative space create a meditative quality that brings calm to busy environments. Drawing from Japanese aesthetics and Scandinavian design principles, it represents the intersection of Eastern philosophy and Western modernism. Perfect for minimalist interiors, meditation spaces, or anywhere that needs visual serenity. Created and signed by the HubOfArt Collective.',
      collectionId: createdCollections[4].id, // Minimalist Statements
      style: 'Minimalist',
      orientation: 'Square',
      basePrice: 78,
      status: ProductStatus.ACTIVE,
      bestseller: true,
      colorPalette: ['#000000', '#2C2C2C', '#5A5A5A', '#888888', '#FFFFFF'],
      tags: 'minimalist, monochrome, zen, simple, calm',
    },
  ];

  const createdProducts = await Promise.all(
    products.map((product) =>
      prisma.product.upsert({
        where: { slug: product.slug },
        update: {},
        create: product,
      })
    )
  );
  console.log(`✅ Created ${createdProducts.length} products`);

  // Create product images and sizes for each product
  for (const product of createdProducts) {
    // Create main product image
    await prisma.productImage.upsert({
      where: { id: `${product.id}-main` },
      update: {},
      create: {
        id: `${product.id}-main`,
        productId: product.id,
        imageUrl: `/images/products/${product.slug}-main.jpg`,
        imageType: 'MAIN',
        displayOrder: 0,
        altText: product.title,
      },
    });

    // Create lifestyle image
    await prisma.productImage.upsert({
      where: { id: `${product.id}-lifestyle` },
      update: {},
      create: {
        id: `${product.id}-lifestyle`,
        productId: product.id,
        imageUrl: `/images/products/${product.slug}-lifestyle.jpg`,
        imageType: 'LIFESTYLE',
        displayOrder: 1,
        altText: `${product.title} in room setting`,
      },
    });

    // Create mockup image
    await prisma.productImage.upsert({
      where: { id: `${product.id}-mockup` },
      update: {},
      create: {
        id: `${product.id}-mockup`,
        productId: product.id,
        imageUrl: `/images/products/${product.slug}-mockup.jpg`,
        imageType: 'MOCKUP',
        displayOrder: 2,
        altText: `${product.title} mockup`,
      },
    });

    // Create sizes based on orientation
    const sizes =
      product.orientation === 'Portrait'
        ? [
            { name: '12x16"', width: 12, height: 16, price: 0 },
            { name: '16x20"', width: 16, height: 20, price: 20 },
            { name: '18x24"', width: 18, height: 24, price: 30 },
            { name: '24x36"', width: 24, height: 36, price: 50 },
          ]
        : product.orientation === 'Square'
        ? [
            { name: '12x12"', width: 12, height: 12, price: 0 },
            { name: '16x16"', width: 16, height: 16, price: 18 },
            { name: '20x20"', width: 20, height: 20, price: 28 },
            { name: '24x24"', width: 24, height: 24, price: 40 },
          ]
        : [
            { name: '16x12"', width: 16, height: 12, price: 0 },
            { name: '20x16"', width: 20, height: 16, price: 20 },
            { name: '24x18"', width: 24, height: 18, price: 30 },
            { name: '36x24"', width: 36, height: 24, price: 50 },
          ];

    await Promise.all(
      sizes.map((size) =>
        prisma.productSize.upsert({
          where: { id: `${product.id}-${size.name}` },
          update: {},
          create: {
            id: `${product.id}-${size.name}`,
            productId: product.id,
            sizeName: size.name,
            widthInches: size.width,
            heightInches: size.height,
            priceAdjustment: size.price,
            enabled: true,
          },
        })
      )
    );
  }
  console.log('✅ Created product images and sizes');

  // Create sample reviews
  const review1 = await prisma.review.create({
    data: {
      productId: createdProducts[0].id,
      userId: customer.id,
      rating: 5,
      title: 'Absolutely Stunning!',
      reviewText:
        'This piece exceeded my expectations. The colors are even more vibrant in person, and the quality is outstanding. It\'s become the focal point of my dining room!',
      images: '',
      verifiedPurchase: true,
      status: ReviewStatus.APPROVED,
    },
  });

  const review2 = await prisma.review.create({
    data: {
      productId: createdProducts[3].id,
      userId: customer.id,
      rating: 5,
      title: 'Perfect for my office',
      reviewText:
        'The geometric design adds such a creative energy to my workspace. Love it!',
      images: '',
      verifiedPurchase: true,
      status: ReviewStatus.APPROVED,
    },
  });
  console.log('✅ Created sample reviews');

  // Create email subscriber
  await prisma.emailSubscriber.upsert({
    where: { email: 'subscriber@example.com' },
    update: {},
    create: {
      email: 'subscriber@example.com',
      status: SubscriberStatus.ACTIVE,
    },
  });
  console.log('✅ Created email subscriber');

  console.log('🎉 Database seeded successfully!');
  console.log('');
  console.log('📝 Test Accounts:');
  console.log('  Admin:    admin@hubofart.com / admin123');
  console.log('  Customer: customer@example.com / customer123');
  console.log('');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
