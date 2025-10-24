import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// DELETE /api/wishlist/[id] - Remove item from wishlist
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = params;

    // Verify wishlist item belongs to user
    const wishlistItem = await prisma.wishlistItem.findFirst({
      where: {
        id,
        wishlist: {
          userId: session.user.id,
        },
      },
    });

    if (!wishlistItem) {
      return NextResponse.json(
        { error: 'Wishlist item not found' },
        { status: 404 }
      );
    }

    // Delete item
    await prisma.wishlistItem.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Item removed from wishlist' });
  } catch (error: any) {
    console.error('Remove wishlist item error:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from wishlist' },
      { status: 500 }
    );
  }
}
