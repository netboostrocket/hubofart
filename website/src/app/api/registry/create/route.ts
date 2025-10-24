import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { title, eventType, eventDate, description, privacyLevel } = body;

    // Validate required fields
    if (!title || !eventType) {
      return NextResponse.json(
        { error: 'Title and event type are required' },
        { status: 400 }
      );
    }

    // Generate unique slug
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 9);
    const uniqueSlug = `${eventType.toLowerCase().replace(/\s+/g, '-')}-${timestamp}-${randomString}`;

    // Create registry
    const registry = await prisma.giftRegistry.create({
      data: {
        userId: session.user.id,
        title,
        eventType,
        eventDate: eventDate ? new Date(eventDate) : null,
        description: description || null,
        uniqueSlug,
        privacyLevel: privacyLevel || 'PUBLIC',
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    return NextResponse.json({ registry }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating registry:', error);
    return NextResponse.json(
      { error: 'Failed to create registry', details: error.message },
      { status: 500 }
    );
  }
}
