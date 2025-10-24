import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import prisma from '@/lib/prisma';
import Stripe from 'stripe';

// This route must be excluded from middleware body parsing
export const runtime = 'nodejs';

// POST /api/payment/webhook - Handle Stripe webhook events
export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    console.error('No Stripe signature found');
    return NextResponse.json(
      { error: 'No signature' },
      { status: 400 }
    );
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    return NextResponse.json(
      { error: 'Webhook not configured' },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message);
    return NextResponse.json(
      { error: 'Invalid signature' },
      { status: 400 }
    );
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      case 'charge.succeeded':
        console.log('Charge succeeded:', event.data.object.id);
        break;

      case 'charge.refunded':
        await handleChargeRefunded(event.data.object as Stripe.Charge);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

// Handle successful payment
async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('PaymentIntent succeeded:', paymentIntent.id);

  const metadata = paymentIntent.metadata;
  const userId = metadata.userId;

  if (!userId) {
    console.error('No userId in payment metadata');
    return;
  }

  // Parse order details from metadata
  let orderDetails;
  let shippingAddress;
  let billingAddress;

  try {
    orderDetails = metadata.orderDetails ? JSON.parse(metadata.orderDetails) : null;
    shippingAddress = metadata.shippingAddress ? JSON.parse(metadata.shippingAddress) : null;
    billingAddress = metadata.billingAddress ? JSON.parse(metadata.billingAddress) : null;
  } catch (error) {
    console.error('Failed to parse metadata:', error);
  }

  // Get cart items
  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: true,
      size: true,
    },
  });

  if (cartItems.length === 0) {
    console.warn('No cart items found for user:', userId);
    return;
  }

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => {
    const unitPrice = parseFloat(item.product.basePrice.toString()) +
                      parseFloat(item.size.priceAdjustment.toString());
    return sum + (unitPrice * item.quantity);
  }, 0);

  const shippingCost = subtotal >= 100 ? 0 : 15;
  const tax = subtotal * 0.08;
  const total = subtotal + shippingCost + tax;

  // Create order in transaction
  try {
    await prisma.$transaction(async (tx) => {
      // Generate order number
      const orderNumber = `HUB${Date.now()}${Math.floor(Math.random() * 10000)}`;

      // Create order
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          status: 'PROCESSING',
          paymentStatus: 'PAID',
          paymentMethod: 'STRIPE',
          subtotal,
          shippingCost,
          tax,
          total,
          shippingAddress: shippingAddress?.firstName
            ? `${shippingAddress.firstName} ${shippingAddress.lastName}\n${shippingAddress.address}\n${shippingAddress.address2 ? shippingAddress.address2 + '\n' : ''}${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}\n${shippingAddress.country || 'United States'}`
            : null,
          billingAddress: billingAddress?.firstName
            ? `${billingAddress.firstName} ${billingAddress.lastName}\n${billingAddress.address}\n${billingAddress.address2 ? billingAddress.address2 + '\n' : ''}${billingAddress.city}, ${billingAddress.state} ${billingAddress.zipCode}\n${billingAddress.country || 'United States'}`
            : null,
          stripePaymentIntentId: paymentIntent.id,
          items: {
            create: cartItems.map((item) => {
              const unitPrice = parseFloat(item.product.basePrice.toString()) +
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
      });

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { userId },
      });

      console.log('Order created successfully:', order.orderNumber);
    });
  } catch (error) {
    console.error('Failed to create order:', error);
    throw error;
  }
}

// Handle failed payment
async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.error('PaymentIntent failed:', paymentIntent.id);
  console.error('Failure reason:', paymentIntent.last_payment_error?.message);

  // You could store this failure in database or send notification
  const userId = paymentIntent.metadata.userId;
  if (userId) {
    // TODO: Notify user of payment failure
    // TODO: Create failed order record for tracking
  }
}

// Handle charge refund
async function handleChargeRefunded(charge: Stripe.Charge) {
  console.log('Charge refunded:', charge.id);

  // Find order by payment intent ID
  const order = await prisma.order.findFirst({
    where: {
      stripePaymentIntentId: charge.payment_intent as string,
    },
  });

  if (order) {
    // Update order status
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'REFUNDED',
        status: 'CANCELLED',
      },
    });

    console.log('Order marked as refunded:', order.orderNumber);
  }
}
