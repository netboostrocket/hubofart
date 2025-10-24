import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    const product = await prisma.product.findUnique({
      where: { slug, status: 'ACTIVE' },
      include: {
        collection: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
          },
        },
        images: {
          orderBy: { displayOrder: 'asc' },
        },
        sizes: {
          where: { enabled: true },
          orderBy: { priceAdjustment: 'asc' },
        },
        reviews: {
          where: { status: 'APPROVED' },
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
        _count: {
          select: {
            reviews: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Calculate average rating
    const avgRating = await prisma.review.aggregate({
      where: {
        productId: product.id,
        status: 'APPROVED',
      },
      _avg: {
        rating: true,
      },
    });

    // Get related products from same collection
    const relatedProducts = await prisma.product.findMany({
      where: {
        collectionId: product.collectionId,
        status: 'ACTIVE',
        id: { not: product.id },
      },
      take: 4,
      include: {
        images: {
          where: { imageType: 'MAIN' },
          take: 1,
        },
      },
    });

    return NextResponse.json({
      product: {
        ...product,
        averageRating: avgRating._avg.rating || 0,
      },
      relatedProducts,
    });
  } catch (error: any) {
    console.error('Product API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}
