import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ordersController } from '@/lib/paypal';
import prisma from '@/lib/prisma';

// POST /api/payment/paypal/capture-order - Capture PayPal payment
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // Capture the payment
    const captureRequest = {
      id: orderId,
      prefer: 'return=representation',
    };

    const { body: capturedOrder } = await ordersController.ordersCapture(
      captureRequest
    );

    // Verify capture was successful
    if (capturedOrder.status !== 'COMPLETED') {
      return NextResponse.json(
        { error: 'Payment capture failed', status: capturedOrder.status },
        { status: 400 }
      );
    }

    // Get cart items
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

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => {
      const unitPrice =
        parseFloat(item.product.basePrice.toString()) +
        parseFloat(item.size.priceAdjustment.toString());
      return sum + unitPrice * item.quantity;
    }, 0);

    const shippingCost = subtotal >= 100 ? 0 : 15;
    const tax = subtotal * 0.08;
    const total = subtotal + shippingCost + tax;

    // Extract shipping address from PayPal order
    const paypalShipping = capturedOrder.purchaseUnits?.[0]?.shipping;
    const shippingAddress = paypalShipping
      ? `${paypalShipping.name?.fullName || ''}\n${paypalShipping.address?.addressLine1 || ''}\n${paypalShipping.address?.addressLine2 ? paypalShipping.address.addressLine2 + '\n' : ''}${paypalShipping.address?.adminArea2 || ''}, ${paypalShipping.address?.adminArea1 || ''} ${paypalShipping.address?.postalCode || ''}\n${paypalShipping.address?.countryCode || 'US'}`
      : null;

    // Create order in database
    try {
      const newOrder = await prisma.$transaction(async (tx) => {
        // Generate order number
        const orderNumber = `HUB${Date.now()}${Math.floor(Math.random() * 10000)}`;

        // Create order
        const order = await tx.order.create({
          data: {
            orderNumber,
            userId: session.user.id,
            status: 'PROCESSING',
            paymentStatus: 'PAID',
            paymentMethod: 'PAYPAL',
            subtotal,
            shippingCost,
            tax,
            total,
            shippingAddress,
            billingAddress: shippingAddress, // Use same for billing
            paypalOrderId: capturedOrder.id,
            items: {
              create: cartItems.map((item) => {
                const unitPrice =
                  parseFloat(item.product.basePrice.toString()) +
                  parseFloat(item.size.priceAdjustment.toString());
                return {
                  productId: item.productId,
                  productTitle: item.product.title,
                  productSlug: item.product.slug,
                  sizeId: item.sizeId,
                  sizeName: item.size.sizeName,
                  frameType: item.frameType,
                  quantity: item.quantity,
                  unitPrice,
                  subtotal: unitPrice * item.quantity,
                };
              }),
            },
          },
          include: {
            items: true,
          },
        });

        // Clear cart
        await tx.cartItem.deleteMany({
          where: { userId: session.user.id },
        });

        return order;
      });

      console.log('Order created successfully:', newOrder.orderNumber);

      return NextResponse.json({
        success: true,
        orderId: capturedOrder.id,
        orderNumber: newOrder.orderNumber,
        databaseOrderId: newOrder.id,
        status: capturedOrder.status,
      });
    } catch (dbError: any) {
      console.error('Database error after PayPal capture:', dbError);

      // Payment was captured but database failed
      // In production, you'd want to handle this edge case carefully
      return NextResponse.json(
        {
          error: 'Payment captured but order creation failed',
          paypalOrderId: capturedOrder.id,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('PayPal capture order error:', error);

    return NextResponse.json(
      { error: error.message || 'Failed to capture PayPal payment' },
      { status: 500 }
    );
  }
}
