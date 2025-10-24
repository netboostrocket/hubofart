import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.SETTINGS_ENCRYPTION_KEY || 'default-key-change-in-production-32b';
const IV_LENGTH = 16;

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

export async function GET(req: NextRequest) {
  try {
    const settings = await prisma.systemSettings.findMany({
      where: {
        key: {
          in: ['stripe_publishable_key', 'paypal_client_id', 'paypal_mode'],
        },
      },
    });

    const config: any = {
      stripePublishableKey: '',
      paypalClientId: '',
      paypalMode: 'sandbox',
    };

    settings.forEach((setting) => {
      const value = setting.encrypted && setting.value ? decrypt(setting.value) : (setting.value || '');
      
      if (setting.key === 'stripe_publishable_key') {
        config.stripePublishableKey = value;
      } else if (setting.key === 'paypal_client_id') {
        config.paypalClientId = value;
      } else if (setting.key === 'paypal_mode') {
        config.paypalMode = value || 'sandbox';
      }
    });

    return NextResponse.json(config);
  } catch (error: any) {
    console.error('Error fetching payment config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch payment config' },
      { status: 500 }
    );
  }
}
