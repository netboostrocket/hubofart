import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const paymentMethod = await prisma.paymentMethod.findUnique({
      where: { id },
    });

    if (!paymentMethod || paymentMethod.userId !== session.user.id) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 });
    }

    await prisma.paymentMethod.updateMany({
      where: {
        userId: session.user.id,
        isDefault: true,
      },
      data: {
        isDefault: false,
      },
    });

    const updatedPaymentMethod = await prisma.paymentMethod.update({
      where: { id },
      data: {
        isDefault: true,
      },
    });

    return NextResponse.json({ paymentMethod: updatedPaymentMethod });
  } catch (error: any) {
    console.error('Error setting default payment:', error);
    return NextResponse.json(
      { error: 'Failed to set default payment', details: error.message },
      { status: 500 }
    );
  }
}
