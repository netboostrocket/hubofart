import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.SETTINGS_ENCRYPTION_KEY || 'default-key-change-in-production-32b';

function decrypt(text: string): string {
  try {
    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift()!, 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (error) {
    return text;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Get PayPal credentials from settings for verification
    const settings = await prisma.systemSettings.findMany({
      where: {
        key: {
          in: ['paypal_webhook_id', 'paypal_client_id', 'paypal_client_secret'],
        },
      },
    });

    // Here you would verify the webhook signature with PayPal
    // This requires the PayPal SDK
    
    console.log('PayPal webhook received:', body.event_type);

    // Process different event types
    // switch (body.event_type) {
    //   case 'PAYMENT.CAPTURE.COMPLETED':
    //     // Handle successful payment
    //     break;
    //   case 'PAYMENT.CAPTURE.DENIED':
    //     // Handle failed payment
    //     break;
    // }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Error processing PayPal webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 400 }
    );
  }
}
