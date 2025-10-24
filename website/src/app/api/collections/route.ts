import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/collections - Get all collections
export async function GET(request: NextRequest) {
  try {
    const collections = await prisma.collection.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        _count: {
          select: {
            products: {
              where: { status: 'ACTIVE' },
            },
          },
        },
      },
    });

    return NextResponse.json({ collections });
  } catch (error: any) {
    console.error('Collections GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections' },
      { status: 500 }
    );
  }
}
