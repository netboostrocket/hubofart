import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { printifyClient } from '@/lib/printify';
import { printfulClient } from '@/lib/printful';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get('productId');

    let sizes: any[] = [];

    // If productId is provided, get sizes from database
    if (productId) {
      const product = await prisma.product.findUnique({
        where: { id: productId, status: 'ACTIVE' },
        include: {
          sizes: {
            where: { enabled: true },
            orderBy: { widthInches: 'asc' },
          },
        },
      });

      if (product && product.sizes.length > 0) {
        sizes = product.sizes.map((size) => ({
          id: size.id,
          name: size.sizeName,
          width: parseFloat(size.widthInches),
          height: parseFloat(size.heightInches),
          priceAdjustment: parseFloat(size.priceAdjustment),
          source: 'database',
        }));

        return NextResponse.json({ sizes });
      }
    }

    // If no sizes in database, try fetching from POD services as fallback
    // This provides a seamless experience even before sizes are synced
    try {
      const printifySizes = await printifyClient.getCanvasSizes();
      const printfulSizes = await printfulClient.getCanvasSizes();

      // Combine and deduplicate sizes
      const combinedSizes = [
        ...printifySizes.map((s) => ({ ...s, source: 'printify' as const })),
        ...printfulSizes.map((s) => ({ ...s, source: 'printful' as const })),
      ];

      // Deduplicate by dimensions
      const uniqueSizes = combinedSizes.reduce((acc: any[], size) => {
        const exists = acc.find(
          (s) => s.width === size.width && s.height === size.height
        );

        if (!exists) {
          acc.push({
            id: size.id,
            name: size.title,
            width: size.width,
            height: size.height,
            priceAdjustment: (size as any).price || 0,
            source: size.source,
          });
        }

        return acc;
      }, []);

      // Sort by area (width * height)
      uniqueSizes.sort((a, b) => a.width * a.height - b.width * b.height);

      sizes = uniqueSizes;
    } catch (err) {
      console.error('Error fetching sizes from POD services:', err);
      // Return default sizes if API calls fail
      sizes = getDefaultSizes();
    }

    return NextResponse.json({ sizes });
  } catch (error: any) {
    console.error('Error fetching sizes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sizes', sizes: getDefaultSizes() },
      { status: 500 }
    );
  }
}

// Default fallback sizes
function getDefaultSizes() {
  return [
    { id: 'default-1', name: '8x10"', width: 8, height: 10, priceAdjustment: 0, source: 'database' },
    { id: 'default-2', name: '11x14"', width: 11, height: 14, priceAdjustment: 10, source: 'database' },
    { id: 'default-3', name: '16x20"', width: 16, height: 20, priceAdjustment: 20, source: 'database' },
    { id: 'default-4', name: '18x24"', width: 18, height: 24, priceAdjustment: 30, source: 'database' },
    { id: 'default-5', name: '24x36"', width: 24, height: 36, priceAdjustment: 50, source: 'database' },
  ];
}
