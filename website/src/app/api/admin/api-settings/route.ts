import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const settings = {
    picsart: {
      key: process.env.PICSART_API_KEY ? '••••••' + process.env.PICSART_API_KEY.slice(-4) : '',
      connected: !!process.env.PICSART_API_KEY,
      credits: 1000,
    },
    printify: {
      key: process.env.PRINTIFY_API_TOKEN ? '••••••' + process.env.PRINTIFY_API_TOKEN.slice(-4) : '',
      connected: !!process.env.PRINTIFY_API_TOKEN,
      shopId: process.env.PRINTIFY_SHOP_ID || '',
    },
    printful: {
      key: process.env.PRINTFUL_API_TOKEN ? '••••••' + process.env.PRINTFUL_API_TOKEN.slice(-4) : '',
      connected: !!process.env.PRINTFUL_API_TOKEN,
      storeId: '',
    },
    openai: {
      key: process.env.OPENAI_API_KEY ? '••••••' + process.env.OPENAI_API_KEY.slice(-4) : '',
      connected: !!process.env.OPENAI_API_KEY,
      model: 'gpt-4-vision-preview',
    },
    deepseek: {
      key: 'sk-cc6cfd63ebd344c3a82f695c1b1b97e8',
      connected: true,
    },
    openrouter: {
      key: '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',
      connected: true,
    },
  };

  return NextResponse.json(settings);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { service, config } = await request.json();
  
  // In production, save to database or encrypted storage
  // For now, return success for testing
  
  return NextResponse.json({ 
    connected: true, 
    message: 'API key saved successfully',
    ...config 
  });
}
