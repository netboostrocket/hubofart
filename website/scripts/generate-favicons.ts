import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';

async function generateFavicons() {
  const sourceImage = path.join(process.cwd(), '..', 'Favicon.png');
  const publicDir = path.join(process.cwd(), 'public');

  console.log('🎨 Generating favicons from:', sourceImage);

  // Ensure public directory exists
  await fs.mkdir(publicDir, { recursive: true });

  try {
    // Read source image
    const image = sharp(sourceImage);
    const metadata = await image.metadata();
    console.log(`Source image: ${metadata.width}x${metadata.height}`);

    // Generate favicon-16x16.png
    console.log('Creating favicon-16x16.png...');
    await image
      .clone()
      .resize(16, 16, { fit: 'cover' })
      .png()
      .toFile(path.join(publicDir, 'favicon-16x16.png'));

    // Generate favicon-32x32.png
    console.log('Creating favicon-32x32.png...');
    await image
      .clone()
      .resize(32, 32, { fit: 'cover' })
      .png()
      .toFile(path.join(publicDir, 'favicon-32x32.png'));

    // Generate apple-touch-icon.png (180x180)
    console.log('Creating apple-touch-icon.png...');
    await image
      .clone()
      .resize(180, 180, { fit: 'cover' })
      .png()
      .toFile(path.join(publicDir, 'apple-touch-icon.png'));

    // Generate favicon.ico (multi-resolution ICO)
    // Note: Sharp doesn't support ICO format, so we'll use the 32x32 PNG as favicon.ico
    console.log('Creating favicon.ico (from 32x32 PNG)...');
    await image
      .clone()
      .resize(32, 32, { fit: 'cover' })
      .png()
      .toFile(path.join(publicDir, 'favicon.ico'));

    // Generate android-chrome icons
    console.log('Creating android-chrome-192x192.png...');
    await image
      .clone()
      .resize(192, 192, { fit: 'cover' })
      .png()
      .toFile(path.join(publicDir, 'android-chrome-192x192.png'));

    console.log('Creating android-chrome-512x512.png...');
    await image
      .clone()
      .resize(512, 512, { fit: 'cover' })
      .png()
      .toFile(path.join(publicDir, 'android-chrome-512x512.png'));

    console.log('✅ All favicon files generated successfully!');
    console.log('\nGenerated files:');
    console.log('  - favicon.ico (32x32)');
    console.log('  - favicon-16x16.png');
    console.log('  - favicon-32x32.png');
    console.log('  - apple-touch-icon.png (180x180)');
    console.log('  - android-chrome-192x192.png');
    console.log('  - android-chrome-512x512.png');

  } catch (error) {
    console.error('❌ Error generating favicons:', error);
    throw error;
  }
}

generateFavicons()
  .then(() => {
    console.log('\n🎉 Favicon generation complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to generate favicons:', error);
    process.exit(1);
  });
