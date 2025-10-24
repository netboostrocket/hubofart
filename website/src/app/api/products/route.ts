import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const sort = searchParams.get('sort') || 'featured';
    const collection = searchParams.get('collection');
    const orientation = searchParams.get('orientation');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const search = searchParams.get('search');

    // Build where clause
    const where: any = {
      status: 'ACTIVE',
    };

    if (collection) {
      where.collection = {
        slug: collection,
      };
    }

    if (orientation) {
      where.orientation = orientation;
    }

    if (minPrice || maxPrice) {
      where.basePrice = {};
      if (minPrice) where.basePrice.gte = parseFloat(minPrice);
      if (maxPrice) where.basePrice.lte = parseFloat(maxPrice);
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ];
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

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Fetch products with relations
    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          collection: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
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
      prisma.product.count({ where }),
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
      products: productsWithRating,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasMore: page * limit < totalCount,
      },
    });
  } catch (error: any) {
    console.error('Products API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
