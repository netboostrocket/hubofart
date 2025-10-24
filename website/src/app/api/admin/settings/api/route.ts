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
    return text;
  }
}

const SETTINGS_KEYS = [
  'stripe_publishable_key',
  'stripe_secret_key',
  'stripe_webhook_secret',
  'paypal_client_id',
  'paypal_client_secret',
  'paypal_webhook_id',
  'paypal_mode',
  'openai_api_key',
  'aws_access_key_id',
  'aws_secret_access_key',
  'aws_region',
  'aws_s3_bucket',
  'easypost_api_key',
  'taxjar_api_key',
  'printify_api_key',
  'printful_api_key',
];

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const settings = await prisma.systemSettings.findMany({
      where: { key: { in: SETTINGS_KEYS } },
    });

    const settingsObj: any = {
      stripePublishableKey: '',
      stripeSecretKey: '',
      stripeWebhookSecret: '',
      paypalClientId: '',
      paypalClientSecret: '',
      paypalWebhookId: '',
      paypalMode: 'sandbox',
      openaiApiKey: '',
      awsAccessKeyId: '',
      awsSecretAccessKey: '',
      awsRegion: 'us-east-1',
      awsS3Bucket: '',
      easypostApiKey: '',
      taxjarApiKey: '',
      printifyApiKey: '',
      printfulApiKey: '',
    };

    const secretKeys = ['stripe_secret_key', 'stripe_webhook_secret', 'paypal_client_secret', 'openai_api_key',
                        'aws_secret_access_key', 'easypost_api_key', 'taxjar_api_key', 'printify_api_key', 'printful_api_key'];

    settings.forEach((setting) => {
      let value = setting.encrypted && setting.value ? decrypt(setting.value) : (setting.value || '');

      // Mask secret keys
      if (secretKeys.includes(setting.key) && value) {
        value = '••••••••';
      }

      const mapping: Record<string, string> = {
        'stripe_publishable_key': 'stripePublishableKey',
        'stripe_secret_key': 'stripeSecretKey',
        'stripe_webhook_secret': 'stripeWebhookSecret',
        'paypal_client_id': 'paypalClientId',
        'paypal_client_secret': 'paypalClientSecret',
        'paypal_webhook_id': 'paypalWebhookId',
        'paypal_mode': 'paypalMode',
        'openai_api_key': 'openaiApiKey',
        'aws_access_key_id': 'awsAccessKeyId',
        'aws_secret_access_key': 'awsSecretAccessKey',
        'aws_region': 'awsRegion',
        'aws_s3_bucket': 'awsS3Bucket',
        'easypost_api_key': 'easypostApiKey',
        'taxjar_api_key': 'taxjarApiKey',
        'printify_api_key': 'printifyApiKey',
        'printful_api_key': 'printfulApiKey',
      };

      if (mapping[setting.key]) {
        settingsObj[mapping[setting.key]] = value;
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

    const settingsMap = [
      { key: 'stripe_publishable_key', value: body.stripePublishableKey, encrypted: false },
      { key: 'stripe_secret_key', value: body.stripeSecretKey, encrypted: true },
      { key: 'stripe_webhook_secret', value: body.stripeWebhookSecret, encrypted: true },
      { key: 'paypal_client_id', value: body.paypalClientId, encrypted: false },
      { key: 'paypal_client_secret', value: body.paypalClientSecret, encrypted: true },
      { key: 'paypal_webhook_id', value: body.paypalWebhookId, encrypted: false },
      { key: 'paypal_mode', value: body.paypalMode, encrypted: false },
      { key: 'openai_api_key', value: body.openaiApiKey, encrypted: true },
      { key: 'aws_access_key_id', value: body.awsAccessKeyId, encrypted: false },
      { key: 'aws_secret_access_key', value: body.awsSecretAccessKey, encrypted: true },
      { key: 'aws_region', value: body.awsRegion, encrypted: false },
      { key: 'aws_s3_bucket', value: body.awsS3Bucket, encrypted: false },
      { key: 'easypost_api_key', value: body.easypostApiKey, encrypted: true },
      { key: 'taxjar_api_key', value: body.taxjarApiKey, encrypted: true },
      { key: 'printify_api_key', value: body.printifyApiKey, encrypted: true },
      { key: 'printful_api_key', value: body.printfulApiKey, encrypted: true },
    ];

    for (const setting of settingsMap) {
      if (!setting.value || setting.value.includes('••')) continue;

      const valueToStore = setting.encrypted ? encrypt(setting.value) : setting.value;

      await prisma.systemSettings.upsert({
        where: { key: setting.key },
        update: { value: valueToStore, encrypted: setting.encrypted },
        create: { key: setting.key, value: valueToStore, encrypted: setting.encrypted },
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
