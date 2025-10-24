import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET /api/reviews/[productId] - Get reviews for a product
export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    const { productId } = params;
    const { searchParams } = new URL(request.url);

    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Sort options
    const sortBy = searchParams.get('sortBy') || 'recent'; // recent, helpful, rating

    // Rating filter
    const ratingFilter = searchParams.get('rating');

    // Build where clause
    const where: any = {
      productId,
      status: 'APPROVED', // Only show approved reviews
    };

    if (ratingFilter) {
      where.rating = parseInt(ratingFilter);
    }

    // Build orderBy clause
    let orderBy: any;
    switch (sortBy) {
      case 'helpful':
        orderBy = { helpfulCount: 'desc' };
        break;
      case 'rating':
        orderBy = [{ rating: 'desc' }, { createdAt: 'desc' }];
        break;
      case 'recent':
      default:
        orderBy = { createdAt: 'desc' };
    }

    // Get reviews
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
            },
          },
        },
      }),
      prisma.review.count({ where }),
    ]);

    // Get rating distribution
    const ratingDistribution = await prisma.review.groupBy({
      by: ['rating'],
      where: {
        productId,
        status: 'APPROVED',
      },
      _count: {
        rating: true,
      },
    });

    // Calculate average rating
    const ratingStats = await prisma.review.aggregate({
      where: {
        productId,
        status: 'APPROVED',
      },
      _avg: {
        rating: true,
      },
      _count: {
        rating: true,
      },
    });

    // Format rating distribution
    const distribution = [5, 4, 3, 2, 1].map((stars) => {
      const found = ratingDistribution.find((r) => r.rating === stars);
      return {
        stars,
        count: found?._count.rating || 0,
        percentage:
          ratingStats._count.rating > 0
            ? ((found?._count.rating || 0) / ratingStats._count.rating) * 100
            : 0,
      };
    });

    // Format reviews for response (hide last name initial)
    const formattedReviews = reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      title: review.title,
      reviewText: review.reviewText,
      verifiedPurchase: review.verifiedPurchase,
      helpfulCount: review.helpfulCount,
      createdAt: review.createdAt,
      user: {
        name: `${review.user.firstName} ${review.user.lastName?.charAt(0) || ''}.`,
      },
    }));

    return NextResponse.json({
      reviews: formattedReviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        averageRating: ratingStats._avg.rating?.toFixed(1) || '0',
        totalReviews: ratingStats._count.rating,
        distribution,
      },
    });
  } catch (error: any) {
    console.error('Get reviews error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}
