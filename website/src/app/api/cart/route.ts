import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/cart - Get user's cart
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: {
        product: {
          include: {
            images: {
              where: { imageType: 'MAIN' },
              take: 1,
            },
            collection: {
              select: { name: true, slug: true },
            },
          },
        },
        size: true,
      },
      orderBy: { addedAt: 'desc' },
    });

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => {
      const basePrice = parseFloat(item.product.basePrice.toString());
      const sizeAdjustment = parseFloat(item.size.priceAdjustment.toString());
      const itemPrice = (basePrice + sizeAdjustment) * item.quantity;
      return sum + itemPrice;
    }, 0);

    return NextResponse.json({
      items: cartItems,
      subtotal,
      itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
    });
  } catch (error: any) {
    console.error('Cart GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

// POST /api/cart - Add item to cart
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { productId, sizeId, frameType, quantity = 1 } = body;

    // Validate inputs
    if (!productId || !sizeId || !frameType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if product exists and is active
    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        status: 'ACTIVE',
      },
    });

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found or unavailable' },
        { status: 404 }
      );
    }

    // Check if size exists
    const size = await prisma.productSize.findFirst({
      where: {
        id: sizeId,
        productId,
        enabled: true,
      },
    });

    if (!size) {
      return NextResponse.json(
        { error: 'Size not available' },
        { status: 404 }
      );
    }

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        userId: session.user.id,
        productId,
        sizeId,
        frameType,
      },
    });

    let cartItem;

    if (existingItem) {
      // Update quantity
      cartItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: existingItem.quantity + quantity,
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
          size: true,
        },
      });
    } else {
      // Create new cart item
      cartItem = await prisma.cartItem.create({
        data: {
          userId: session.user.id,
          productId,
          sizeId,
          frameType,
          quantity,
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
          size: true,
        },
      });
    }

    return NextResponse.json(
      { item: cartItem, message: 'Item added to cart' },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Cart POST error:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

// DELETE /api/cart - Clear entire cart
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await prisma.cartItem.deleteMany({
      where: { userId: session.user.id },
    });

    return NextResponse.json({ message: 'Cart cleared successfully' });
  } catch (error: any) {
    console.error('Cart DELETE error:', error);
    return NextResponse.json(
      { error: 'Failed to clear cart' },
      { status: 500 }
    );
  }
}
