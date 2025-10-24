import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { printifyClient } from '@/lib/printify';
import { printfulClient } from '@/lib/printful';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ service: string }> }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { service } = await params;

    if (service === 'printify') {
      const result = await printifyClient.testConnection();
      return NextResponse.json(result);
    } else if (service === 'printful') {
      const result = await printfulClient.testConnection();
      return NextResponse.json(result);
    } else {
      return NextResponse.json(
        { success: false, message: 'Invalid service' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Test connection error:', error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
