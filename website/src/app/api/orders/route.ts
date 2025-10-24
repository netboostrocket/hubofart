import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/orders - Get user's orders
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const status = searchParams.get('status');

    const where: any = { userId: session.user.id };

    if (status && status !== 'all') {
      where.status = status.toUpperCase();
    }

    const skip = (page - 1) * limit;

    const [orders, totalCount] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          items: {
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
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error: any) {
    console.error('Orders GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create new order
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
    const {
      shippingAddress,
      billingAddress,
      paymentMethod,
      stripePaymentId,
      paypalOrderId,
    } = body;

    // Validate required fields
    if (!shippingAddress || !billingAddress || !paymentMethod) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get user's cart items
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: session.user.id },
      include: {
        product: true,
        size: true,
      },
    });

    if (cartItems.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty' },
        { status: 400 }
      );
    }

    // Calculate order totals
    let subtotal = 0;
    const orderItems = cartItems.map((item) => {
      const basePrice = parseFloat(item.product.basePrice.toString());
      const sizeAdjustment = parseFloat(item.size.priceAdjustment.toString());
      const unitPrice = basePrice + sizeAdjustment;
      const itemSubtotal = unitPrice * item.quantity;
      subtotal += itemSubtotal;

      return {
        productId: item.productId,
        sizeId: item.sizeId,
        frameType: item.frameType,
        quantity: item.quantity,
        unitPrice,
        subtotal: itemSubtotal,
      };
    });

    // Calculate shipping (free over $100, otherwise $15)
    const shippingCost = subtotal >= 100 ? 0 : 15;

    // Calculate tax (8%)
    const tax = subtotal * 0.08;

    // Calculate total
    const total = subtotal + shippingCost + tax;

    // Generate order number
    const orderNumber = `HUB${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          userId: session.user.id,
          orderNumber,
          status: 'PENDING',
          paymentStatus: stripePaymentId || paypalOrderId ? 'PAID' : 'PENDING',
          fulfillmentStatus: 'UNFULFILLED',
          subtotal,
          shippingCost,
          tax,
          discountAmount: 0,
          total,
          shippingAddress,
          billingAddress,
          customerEmail: session.user.email!,
          paymentMethod,
          stripePaymentId,
          paypalOrderId,
          items: {
            create: orderItems,
          },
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
                },
              },
              size: true,
            },
          },
        },
      });

      // Clear user's cart
      await tx.cartItem.deleteMany({
        where: { userId: session.user.id },
      });

      return newOrder;
    });

    // TODO: Send order confirmation email
    // TODO: Create Printify orders for fulfillment

    return NextResponse.json(
      {
        order,
        message: 'Order created successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Orders POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    );
  }
}
