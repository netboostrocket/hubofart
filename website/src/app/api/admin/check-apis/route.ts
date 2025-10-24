import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const apiStatus = {
    picsart: {
      connected: !!process.env.PICSART_API_KEY,
      key: process.env.PICSART_API_KEY,
    },
    printify: {
      connected: !!process.env.PRINTIFY_API_TOKEN,
    },
    openai: {
      connected: !!process.env.OPENAI_API_KEY,
    },
  };

  return NextResponse.json(apiStatus);
}
