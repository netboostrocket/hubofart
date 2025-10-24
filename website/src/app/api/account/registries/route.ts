import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const registries = await prisma.giftRegistry.findMany({
      where: {
        userId: session.user.id,
      },
      include: {
        _count: {
          select: {
            items: true,
          },
        },
      },
      orderBy: [
        { eventDate: 'asc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json({ registries });
  } catch (error: any) {
    console.error('Error fetching registries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch registries', details: error.message },
      { status: 500 }
    );
  }
}
