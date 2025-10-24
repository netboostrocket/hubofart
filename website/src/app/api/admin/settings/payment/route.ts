import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.SETTINGS_ENCRYPTION_KEY || 'default-key-change-in-production-32b';
const IV_LENGTH = 16;

function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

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
    return text; // Return original if decryption fails
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await prisma.systemSettings.findMany({
      where: {
        key: {
          in: [
            'stripe_publishable_key',
            'stripe_secret_key',
            'stripe_webhook_secret',
            'paypal_client_id',
            'paypal_client_secret',
            'paypal_webhook_id',
            'paypal_mode',
          ],
        },
      },
    });

    const settingsObj = {
      stripePublishableKey: '',
      stripeSecretKey: '',
      stripeWebhookSecret: '',
      paypalClientId: '',
      paypalClientSecret: '',
      paypalWebhookId: '',
      paypalMode: 'sandbox' as 'sandbox' | 'live',
    };

    settings.forEach((setting) => {
      const value = setting.encrypted && setting.value ? decrypt(setting.value) : (setting.value || '');
      
      switch (setting.key) {
        case 'stripe_publishable_key':
          settingsObj.stripePublishableKey = value;
          break;
        case 'stripe_secret_key':
          settingsObj.stripeSecretKey = value ? '••••••••' : '';
          break;
        case 'stripe_webhook_secret':
          settingsObj.stripeWebhookSecret = value ? '••••••••' : '';
          break;
        case 'paypal_client_id':
          settingsObj.paypalClientId = value;
          break;
        case 'paypal_client_secret':
          settingsObj.paypalClientSecret = value ? '••••••••' : '';
          break;
        case 'paypal_webhook_id':
          settingsObj.paypalWebhookId = value;
          break;
        case 'paypal_mode':
          settingsObj.paypalMode = value as 'sandbox' | 'live';
          break;
      }
    });

    return NextResponse.json({ settings: settingsObj });
  } catch (error: any) {
    console.error('Error fetching settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch settings', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      stripePublishableKey,
      stripeSecretKey,
      stripeWebhookSecret,
      paypalClientId,
      paypalClientSecret,
      paypalWebhookId,
      paypalMode,
    } = body;

    const settingsToSave = [
      { key: 'stripe_publishable_key', value: stripePublishableKey, encrypted: false },
      { key: 'stripe_secret_key', value: stripeSecretKey && !stripeSecretKey.includes('••') ? encrypt(stripeSecretKey) : undefined, encrypted: true },
      { key: 'stripe_webhook_secret', value: stripeWebhookSecret && !stripeWebhookSecret.includes('••') ? encrypt(stripeWebhookSecret) : undefined, encrypted: true },
      { key: 'paypal_client_id', value: paypalClientId, encrypted: false },
      { key: 'paypal_client_secret', value: paypalClientSecret && !paypalClientSecret.includes('••') ? encrypt(paypalClientSecret) : undefined, encrypted: true },
      { key: 'paypal_webhook_id', value: paypalWebhookId, encrypted: false },
      { key: 'paypal_mode', value: paypalMode, encrypted: false },
    ];

    for (const setting of settingsToSave) {
      if (setting.value === undefined) continue; // Skip masked values

      await prisma.systemSettings.upsert({
        where: { key: setting.key },
        update: { value: setting.value, encrypted: setting.encrypted },
        create: { key: setting.key, value: setting.value, encrypted: setting.encrypted },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error saving settings:', error);
    return NextResponse.json(
      { error: 'Failed to save settings', details: error.message },
      { status: 500 }
    );
  }
}
