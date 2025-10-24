import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const query = searchParams.get('query');
    const type = searchParams.get('type') || 'name';

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    let whereClause: any = {
      privacyLevel: 'PUBLIC', // Only search public registries
    };

    // Build search query based on type
    switch (type) {
      case 'name':
        // Search in title and user name
        whereClause.OR = [
          { title: { contains: query, mode: 'insensitive' } },
          {
            user: {
              OR: [
                { firstName: { contains: query, mode: 'insensitive' } },
                { lastName: { contains: query, mode: 'insensitive' } },
              ],
            },
          },
        ];
        break;

      case 'event':
        whereClause.eventType = { contains: query, mode: 'insensitive' };
        break;

      case 'id':
        // Search by unique slug (remove any URL parts)
        const slugPart = query.split('/').pop() || query;
        whereClause.uniqueSlug = { contains: slugPart, mode: 'insensitive' };
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid search type' },
          { status: 400 }
        );
    }

    const registries = await prisma.giftRegistry.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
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
      take: 20, // Limit results
    });

    return NextResponse.json({ registries });
  } catch (error: any) {
    console.error('Error searching registries:', error);
    return NextResponse.json(
      { error: 'Failed to search registries', details: error.message },
      { status: 500 }
    );
  }
}
