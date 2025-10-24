import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/wishlist - Get all wishlist items for user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's default wishlist
    const wishlist = await prisma.wishlist.findFirst({
      where: {
        userId: session.user.id,
        name: 'My Wishlist', // Default wishlist
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: {
                  where: { imageType: 'MAIN' },
                  take: 1,
                },
                sizes: {
                  where: { enabled: true },
                  orderBy: { priceAdjustment: 'asc' },
                  take: 1,
                },
                collection: true,
              },
            },
          },
          orderBy: {
            addedAt: 'desc',
          },
        },
      },
    });

    if (!wishlist) {
      // Create default wishlist if it doesn't exist
      const newWishlist = await prisma.wishlist.create({
        data: {
          userId: session.user.id,
          name: 'My Wishlist',
        },
        include: {
          items: true,
        },
      });

      return NextResponse.json({
        wishlist: newWishlist,
        items: [],
        totalItems: 0,
      });
    }

    return NextResponse.json({
      wishlist: {
        id: wishlist.id,
        name: wishlist.name,
      },
      items: wishlist.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        addedAt: item.addedAt,
        product: {
          id: item.product.id,
          title: item.product.title,
          slug: item.product.slug,
          basePrice: item.product.basePrice,
          images: item.product.images,
          sizes: item.product.sizes,
          collection: item.product.collection,
          status: item.product.status,
        },
      })),
      totalItems: wishlist.items.length,
    });
  } catch (error: any) {
    console.error('Get wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wishlist' },
      { status: 500 }
    );
  }
}

// POST /api/wishlist - Add item to wishlist
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'You must be logged in to save to wishlist' },
        { status: 401 }
      );
    }

    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Get or create user's default wishlist
    let wishlist = await prisma.wishlist.findFirst({
      where: {
        userId: session.user.id,
        name: 'My Wishlist',
      },
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: {
          userId: session.user.id,
          name: 'My Wishlist',
        },
      });
    }

    // Check if item already in wishlist
    const existingItem = await prisma.wishlistItem.findFirst({
      where: {
        wishlistId: wishlist.id,
        productId,
      },
    });

    if (existingItem) {
      return NextResponse.json(
        { error: 'Item already in wishlist' },
        { status: 400 }
      );
    }

    // Add item to wishlist
    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        wishlistId: wishlist.id,
        productId,
      },
      include: {
        product: {
          include: {
            images: {
              where: { imageType: 'MAIN' },
              take: 1,
            },
          },
        },
      },
    });

    return NextResponse.json({
      message: 'Added to wishlist',
      item: wishlistItem,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Add to wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to add to wishlist' },
      { status: 500 }
    );
  }
}

// DELETE /api/wishlist - Clear entire wishlist
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's default wishlist
    const wishlist = await prisma.wishlist.findFirst({
      where: {
        userId: session.user.id,
        name: 'My Wishlist',
      },
    });

    if (!wishlist) {
      return NextResponse.json({ message: 'Wishlist already empty' });
    }

    // Delete all items
    await prisma.wishlistItem.deleteMany({
      where: {
        wishlistId: wishlist.id,
      },
    });

    return NextResponse.json({ message: 'Wishlist cleared' });
  } catch (error: any) {
    console.error('Clear wishlist error:', error);
    return NextResponse.json(
      { error: 'Failed to clear wishlist' },
      { status: 500 }
    );
  }
}
