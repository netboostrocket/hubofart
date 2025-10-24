import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { writeFile } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json({
        error: 'Invalid file type. Only JPG, PNG, and WebP are allowed.'
      }, { status: 400 });
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({
        error: 'File too large. Maximum size is 10MB.'
      }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save to temporary location
    const tempPath = join('/tmp', `upload-${Date.now()}-${file.name}`);
    await writeFile(tempPath, buffer);

    // Get PicsArt API key from environment
    const picsartApiKey = process.env.PICSART_API_KEY || 'paat-e78KDId4OWSzudCtBpg5UUPFB1T';

    if (!picsartApiKey) {
      return NextResponse.json({
        error: 'PicsArt API key not configured'
      }, { status: 500 });
    }

    // Call PicsArt API for upscaling
    const picsartFormData = new FormData();
    const fileBlob = new Blob([buffer], { type: file.type });
    picsartFormData.append('image', fileBlob, file.name);
    picsartFormData.append('upscale_factor', '2'); // 2x upscale

    const picsartResponse = await fetch('https://api.picsart.io/tools/1.0/upscale', {
      method: 'POST',
      headers: {
        'X-Picsart-API-Key': picsartApiKey,
      },
      body: picsartFormData,
    });

    if (!picsartResponse.ok) {
      const errorData = await picsartResponse.json();
      console.error('PicsArt API error:', errorData);
      return NextResponse.json({
        error: 'Failed to upscale image',
        details: errorData
      }, { status: 500 });
    }

    const picsartResult = await picsartResponse.json();

    // Save upscaled image
    const upscaledImageUrl = picsartResult.data?.url;

    if (!upscaledImageUrl) {
      return NextResponse.json({
        error: 'No upscaled image URL returned'
      }, { status: 500 });
    }

    // Download upscaled image
    const imageResponse = await fetch(upscaledImageUrl);
    const imageBuffer = await imageResponse.arrayBuffer();

    // Save to public folder
    const filename = `upscaled-${Date.now()}-${file.name}`;
    const publicPath = join(process.cwd(), 'public', 'uploads', filename);
    await writeFile(publicPath, Buffer.from(imageBuffer));

    return NextResponse.json({
      success: true,
      originalSize: file.size,
      originalName: file.name,
      upscaledUrl: `/uploads/${filename}`,
      picsartData: picsartResult.data,
    });

  } catch (error) {
    console.error('Upscale error:', error);
    return NextResponse.json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
