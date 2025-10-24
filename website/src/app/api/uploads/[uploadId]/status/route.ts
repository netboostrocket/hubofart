import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

const UPSCALE_API_URL = process.env.NEXT_PUBLIC_UPSCALE_API_URL || 'http://localhost:8000';

export async function GET(
  request: NextRequest,
  { params }: { params: { uploadId: string } }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { uploadId } = params;

    // Get upload record
    const upload = await prisma.userUpload.findUnique({
      where: { id: uploadId },
      include: {
        upscaledVariants: true,
      },
    });

    if (!upload) {
      return NextResponse.json({ error: 'Upload not found' }, { status: 404 });
    }

    // Check if user owns this upload
    if (upload.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    // If already completed, return the data
    if (upload.upscaleStatus === 'COMPLETED') {
      return NextResponse.json({
        status: 'completed',
        upload,
      });
    }

    // If processing, check the upscaling service
    if (upload.upscaleStatus === 'PROCESSING' && upload.upscaleJobId) {
      try {
        const statusResponse = await fetch(
          `${UPSCALE_API_URL}/status/${upload.upscaleJobId}`
        );

        if (!statusResponse.ok) {
          throw new Error('Failed to check upscaling status');
        }

        const statusData = await statusResponse.json();

        // If completed, save the results
        if (statusData.status === 'completed' && statusData.output_files) {
          // Save upscaled variants to database
          for (const file of statusData.output_files) {
            await prisma.upscaledImage.create({
              data: {
                uploadId: upload.id,
                variantType: file.type.toUpperCase() as any,
                imageUrl: `${UPSCALE_API_URL}${file.url}`,
                width: Math.round(file.print_width_inches * 300), // Convert to pixels at 300 DPI
                height: Math.round(file.print_height_inches * 300),
                printWidthInches: file.print_width_inches,
                printHeightInches: file.print_height_inches,
                fileSizeMb: 0, // TODO: Calculate from actual file
              },
            });
          }

          // Update upload status
          await prisma.userUpload.update({
            where: { id: upload.id },
            data: {
              upscaleStatus: 'COMPLETED',
            },
          });

          // Return updated upload
          const updatedUpload = await prisma.userUpload.findUnique({
            where: { id: upload.id },
            include: {
              upscaledVariants: true,
            },
          });

          return NextResponse.json({
            status: 'completed',
            upload: updatedUpload,
          });
        }

        // If failed, update status
        if (statusData.status === 'failed') {
          await prisma.userUpload.update({
            where: { id: upload.id },
            data: {
              upscaleStatus: 'FAILED',
              upscaleError: statusData.error || 'Upscaling failed',
            },
          });

          return NextResponse.json({
            status: 'failed',
            error: statusData.error,
          });
        }

        // Still processing
        return NextResponse.json({
          status: 'processing',
          progress: statusData.progress || 0,
          message: statusData.message || 'Processing...',
        });
      } catch (error: any) {
        console.error('Status check error:', error);
        return NextResponse.json(
          { error: 'Failed to check upscaling status' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      status: upload.upscaleStatus.toLowerCase(),
      upload,
    });
  } catch (error: any) {
    console.error('Status check error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to check status' },
      { status: 500 }
    );
  }
}
