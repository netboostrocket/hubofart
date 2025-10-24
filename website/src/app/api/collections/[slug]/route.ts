import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/collections/[slug] - Get collection with products
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const sort = searchParams.get('sort') || 'featured';

    // Get collection
    const collection = await prisma.collection.findUnique({
      where: { slug },
    });

    if (!collection) {
      return NextResponse.json(
        { error: 'Collection not found' },
        { status: 404 }
      );
    }

    // Build orderBy clause
    let orderBy: any = {};
    switch (sort) {
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'price-low':
        orderBy = { basePrice: 'asc' };
        break;
      case 'price-high':
        orderBy = { basePrice: 'desc' };
        break;
      case 'bestselling':
        orderBy = { bestseller: 'desc' };
        break;
      default:
        orderBy = { featured: 'desc' };
    }

    const skip = (page - 1) * limit;

    // Get products in collection
    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where: {
          collectionId: collection.id,
          status: 'ACTIVE',
        },
        orderBy,
        skip,
        take: limit,
        include: {
          images: {
            where: { imageType: 'MAIN' },
            orderBy: { displayOrder: 'asc' },
            take: 1,
          },
          sizes: {
            where: { enabled: true },
            orderBy: { priceAdjustment: 'asc' },
          },
          _count: {
            select: {
              reviews: true,
            },
          },
        },
      }),
      prisma.product.count({
        where: {
          collectionId: collection.id,
          status: 'ACTIVE',
        },
      }),
    ]);

    // Calculate average rating for each product
    const productsWithRating = await Promise.all(
      products.map(async (product) => {
        const avgRating = await prisma.review.aggregate({
          where: {
            productId: product.id,
            status: 'APPROVED',
          },
          _avg: {
            rating: true,
          },
        });

        return {
          ...product,
          averageRating: avgRating._avg.rating || 0,
        };
      })
    );

    return NextResponse.json({
      collection,
      products: productsWithRating,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error: any) {
    console.error('Collection GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch collection' },
      { status: 500 }
    );
  }
}
