import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, slug, description, imageUrl, displayOrder } = body;

    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { error: 'Name and slug are required' },
        { status: 400 }
      );
    }

    // Check if slug already exists
    const existing = await prisma.collection.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'A collection with this slug already exists' },
        { status: 400 }
      );
    }

    // Create collection
    const collection = await prisma.collection.create({
      data: {
        name,
        slug,
        description: description || null,
        imageUrl: imageUrl || null,
        displayOrder: displayOrder || 0,
      },
    });

    return NextResponse.json({ collection }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating collection:', error);
    return NextResponse.json(
      { error: 'Failed to create collection', details: error.message },
      { status: 500 }
    );
  }
}
