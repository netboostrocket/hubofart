import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { markup } = await request.json();
  
  // Apply markup to all products
  const products = await prisma.product.findMany();
  
  for (const product of products) {
    const currentBase = parseFloat(product.basePrice.toString());
    const newPrice = currentBase * markup;
    
    await prisma.product.update({
      where: { id: product.id },
      data: { basePrice: newPrice }
    });
  }

  return NextResponse.json({ 
    success: true,
    count: products.length,
    markup 
  });
}
