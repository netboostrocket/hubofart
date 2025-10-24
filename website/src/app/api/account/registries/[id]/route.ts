import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Verify the registry belongs to the user
    const registry = await prisma.giftRegistry.findUnique({
      where: { id },
    });

    if (!registry || registry.userId !== session.user.id) {
      return NextResponse.json({ error: 'Registry not found' }, { status: 404 });
    }

    // Delete the registry (cascade will handle related records)
    await prisma.giftRegistry.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting registry:', error);
    return NextResponse.json(
      { error: 'Failed to delete registry', details: error.message },
      { status: 500 }
    );
  }
}
