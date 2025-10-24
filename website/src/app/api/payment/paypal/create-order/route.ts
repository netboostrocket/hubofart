import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ordersController, formatAmountForPayPal } from '@/lib/paypal';
import prisma from '@/lib/prisma';

// POST /api/payment/paypal/create-order - Create PayPal order
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const {
      amount,
      currency = 'USD',
      orderDetails,
      shippingAddress,
      billingAddress,
    } = await request.json();

    // Validate amount
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { error: 'Invalid amount' },
        { status: 400 }
      );
    }

    // Get user information
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { email: true, firstName: true, lastName: true },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Build purchase units
    const purchaseUnits = [
      {
        amount: {
          currencyCode: currency.toUpperCase(),
          value: formatAmountForPayPal(amount),
          breakdown: {
            itemTotal: {
              currencyCode: currency.toUpperCase(),
              value: formatAmountForPayPal(orderDetails?.subtotal || 0),
            },
            shipping: {
              currencyCode: currency.toUpperCase(),
              value: formatAmountForPayPal(orderDetails?.shippingCost || 0),
            },
            taxTotal: {
              currencyCode: currency.toUpperCase(),
              value: formatAmountForPayPal(orderDetails?.tax || 0),
            },
          },
        },
        description: `HubOfArt.com Order - ${orderDetails?.itemCount || 0} items`,
        customId: session.user.id,
        shipping: shippingAddress
          ? {
              name: {
                fullName: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
              },
              address: {
                addressLine1: shippingAddress.address,
                addressLine2: shippingAddress.address2 || undefined,
                adminArea2: shippingAddress.city,
                adminArea1: shippingAddress.state,
                postalCode: shippingAddress.zipCode,
                countryCode: shippingAddress.country === 'United States' ? 'US' : 'US',
              },
            }
          : undefined,
      },
    ];

    // Create order with PayPal
    const orderRequest = {
      body: {
        intent: 'CAPTURE',
        purchaseUnits,
        applicationContext: {
          returnUrl: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?provider=paypal`,
          cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/checkout?cancelled=true`,
          brandName: 'HubOfArt.com',
          landingPage: 'BILLING',
          shippingPreference: 'SET_PROVIDED_ADDRESS',
          userAction: 'PAY_NOW',
        },
      },
    };

    const { body: order } = await ordersController.ordersCreate(orderRequest);

    return NextResponse.json({
      orderId: order.id,
      status: body.status,
      links: order.links,
    });
  } catch (error: any) {
    console.error('PayPal create order error:', error);

    return NextResponse.json(
      { error: error.message || 'Failed to create PayPal order' },
      { status: 500 }
    );
  }
}
