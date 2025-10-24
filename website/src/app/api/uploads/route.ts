import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

const UPSCALE_API_URL = process.env.NEXT_PUBLIC_UPSCALE_API_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const title = formData.get('title') as string | null;
    const description = formData.get('description') as string | null;
    const tags = formData.get('tags') as string | null;
    const scale = parseInt(formData.get('scale') as string) || 4;
    const generateVariants = formData.get('generateVariants') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Get image dimensions
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // For now, we'll use a simple approach to get dimensions
    // In production, you'd want to use a proper image library
    let width = 1000; // Default values
    let height = 1000;

    // TODO: Use sharp or similar library to get actual dimensions
    // const metadata = await sharp(buffer).metadata();
    // width = metadata.width;
    // height = metadata.height;

    // Create upload record
    const upload = await prisma.userUpload.create({
      data: {
        userId: session.user.id as string,
        originalFileName: file.name,
        originalFileUrl: '', // Will be updated after S3 upload
        originalWidth: width,
        originalHeight: height,
        originalSizeMb: file.size / (1024 * 1024),
        title: title || file.name,
        description: description || '',
        tags: tags || '',
        upscaleStatus: 'PENDING',
      },
    });

    // Submit to upscaling service
    try {
      const upscaleFormData = new FormData();
      upscaleFormData.append('file', file);
      upscaleFormData.append('scale', scale.toString());
      upscaleFormData.append('generate_variants', generateVariants.toString());

      const upscaleResponse = await fetch(`${UPSCALE_API_URL}/upscale`, {
        method: 'POST',
        body: upscaleFormData,
      });

      if (!upscaleResponse.ok) {
        throw new Error('Upscaling service unavailable');
      }

      const upscaleData = await upscaleResponse.json();

      // Update upload with job ID
      await prisma.userUpload.update({
        where: { id: upload.id },
        data: {
          upscaleJobId: upscaleData.job_id,
          upscaleStatus: 'PROCESSING',
        },
      });

      return NextResponse.json({
        uploadId: upload.id,
        jobId: upscaleData.job_id,
        status: 'processing',
      });
    } catch (error: any) {
      // Update upload as failed
      await prisma.userUpload.update({
        where: { id: upload.id },
        data: {
          upscaleStatus: 'FAILED',
          upscaleError: error.message,
        },
      });

      return NextResponse.json(
        { error: 'Failed to start upscaling', uploadId: upload.id },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Upload failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's uploads
    const uploads = await prisma.userUpload.findMany({
      where: {
        userId: session.user.id as string,
      },
      include: {
        upscaledVariants: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ uploads });
  } catch (error: any) {
    console.error('Fetch uploads error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch uploads' },
      { status: 500 }
    );
  }
}
