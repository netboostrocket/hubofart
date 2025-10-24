import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const PICSART_SERVICE_URL = process.env.NEXT_PUBLIC_PICSART_API_URL || 'http://localhost:8000';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const jobId = params.id;

    const job = await prisma.artworkProcessingJob.findUnique({
      where: { id: jobId }
    });

    if (!job) {
      return NextResponse.json(
        { success: false, error: 'Job not found' },
        { status: 404 }
      );
    }

    if (job.picsartJobId) {
      const response = await fetch(`${PICSART_SERVICE_URL}/status/${job.picsartJobId}`);
      const picsartStatus = await response.json();

      await prisma.artworkProcessingJob.update({
        where: { id: jobId },
        data: {
          status: picsartStatus.status,
          processedImages: picsartStatus.result_url ? [picsartStatus.result_url] : null,
        }
      });
    }

    const updatedJob = await prisma.artworkProcessingJob.findUnique({
      where: { id: jobId }
    });

    return NextResponse.json({
      success: true,
      job: updatedJob
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
