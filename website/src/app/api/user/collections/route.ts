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
    const { name, productIds } = body;

    if (!name || !productIds || !Array.isArray(productIds)) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    // For now, we'll store this in the gallery collections table
    // You could also create a separate user collections table
    const uniqueSlug = `${session.user.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const galleryCollection = await prisma.galleryCollection.create({
      data: {
        userId: session.user.id,
        title: name,
        uniqueSlug,
        isPublic: false,
        layoutData: {
          productIds,
          createdAt: new Date().toISOString(),
        },
      },
    });

    return NextResponse.json({
      success: true,
      collection: galleryCollection,
    });
  } catch (error: any) {
    console.error('Error creating user collection:', error);
    return NextResponse.json(
      { error: 'Failed to create collection', details: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const collections = await prisma.galleryCollection.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ collections });
  } catch (error: any) {
    console.error('Error fetching user collections:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collections', details: error.message },
      { status: 500 }
    );
  }
}
