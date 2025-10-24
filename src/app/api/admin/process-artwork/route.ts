import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const PICSART_SERVICE_URL = process.env.NEXT_PUBLIC_PICSART_API_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
  try {
    const { sourceUrl, enhancements } = await request.json();

    const job = await prisma.artworkProcessingJob.create({
      data: {
        sourceImageUrl: sourceUrl,
        status: 'PENDING',
        aiEnhancementsApplied: enhancements || ['upscale'],
      }
    });

    const response = await fetch(`${PICSART_SERVICE_URL}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source_url: sourceUrl,
        job_id: job.id,
        enhancements: enhancements || ['upscale'],
      })
    });

    const result = await response.json();

    await prisma.artworkProcessingJob.update({
      where: { id: job.id },
      data: {
        picsartJobId: result.job_id,
        status: 'PROCESSING',
      }
    });

    return NextResponse.json({
      success: true,
      job_id: job.id,
      message: 'Processing started'
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
