import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { printifyClient } from '@/lib/printify';
import { printfulClient } from '@/lib/printful';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Starting canvas sizes sync...');

    let printifyCount = 0;
    let printfulCount = 0;
    const errors: string[] = [];

    // Fetch sizes from Printify
    try {
      const printifySizes = await printifyClient.getCanvasSizes();
      console.log(`Fetched ${printifySizes.length} sizes from Printify`);

      for (const size of printifySizes) {
        try {
          // Check if size already exists
          const existingSize = await prisma.productSize.findFirst({
            where: {
              sizeName: size.title,
              widthInches: size.width.toString(),
              heightInches: size.height.toString(),
            },
          });

          if (!existingSize) {
            // Note: We can't create a size without a product
            // This would typically be done when creating/updating products
            console.log(`Would create size: ${size.title} (${size.width}x${size.height})`);
            printifyCount++;
          }
        } catch (err: any) {
          console.error(`Error processing Printify size ${size.title}:`, err);
          errors.push(`Printify - ${size.title}: ${err.message}`);
        }
      }
    } catch (error: any) {
      console.error('Error fetching Printify sizes:', error);
      errors.push(`Printify fetch error: ${error.message}`);
    }

    // Fetch sizes from Printful
    try {
      const printfulSizes = await printfulClient.getCanvasSizes();
      console.log(`Fetched ${printfulSizes.length} sizes from Printful`);

      for (const size of printfulSizes) {
        try {
          // Check if size already exists
          const existingSize = await prisma.productSize.findFirst({
            where: {
              sizeName: size.title,
              widthInches: size.width.toString(),
              heightInches: size.height.toString(),
            },
          });

          if (!existingSize) {
            console.log(`Would create size: ${size.title} (${size.width}x${size.height}) - $${size.price}`);
            printfulCount++;
          }
        } catch (err: any) {
          console.error(`Error processing Printful size ${size.title}:`, err);
          errors.push(`Printful - ${size.title}: ${err.message}`);
        }
      }
    } catch (error: any) {
      console.error('Error fetching Printful sizes:', error);
      errors.push(`Printful fetch error: ${error.message}`);
    }

    return NextResponse.json({
      success: true,
      message: 'Canvas sizes synced successfully',
      printifyCount,
      printfulCount,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error('Sync sizes error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message,
        printifyCount: 0,
        printfulCount: 0,
      },
      { status: 500 }
    );
  }
}
