import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const jobs = await prisma.artworkProcessingJob.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const stats = {
      total: jobs.length,
      pending: jobs.filter(j => j.status === 'PENDING').length,
      processing: jobs.filter(j => ['ANALYZING', 'PROCESSING', 'ENHANCING', 'UPSCALING', 'GENERATING_VARIANTS'].includes(j.status)).length,
      completed: jobs.filter(j => j.status === 'COMPLETED').length,
      failed: jobs.filter(j => j.status === 'FAILED').length,
    };

    return NextResponse.json({
      success: true,
      jobs,
      stats
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
