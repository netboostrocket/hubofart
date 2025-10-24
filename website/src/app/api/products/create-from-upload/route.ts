import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { printifyClient } from '@/lib/printify';
import { printfulClient } from '@/lib/printful';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      uploadId,
      variantId,
      podService,
      productData,
    } = body;

    if (!uploadId || !variantId || !podService) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get upload and variant
    const upload = await prisma.userUpload.findUnique({
      where: { id: uploadId },
      include: {
        upscaledVariants: true,
      },
    });

    if (!upload) {
      return NextResponse.json({ error: 'Upload not found' }, { status: 404 });
    }

    // Check ownership
    if (upload.userId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const variant = upload.upscaledVariants.find((v) => v.id === variantId);

    if (!variant) {
      return NextResponse.json({ error: 'Variant not found' }, { status: 404 });
    }

    let podProductId: string | null = null;
    let externalImageUrl: string = variant.imageUrl;

    // Create product in POD service
    if (podService === 'printify') {
      try {
        // Upload image to Printify
        const imageUpload = await printifyClient.uploadImage(
          variant.imageUrl,
          `${productData.title}-${variant.variantType}.png`
        );

        if (!imageUpload || !imageUpload.id) {
          throw new Error('Failed to upload image to Printify');
        }

        // Create product in Printify
        // Note: This is a simplified version. In production, you'd need to:
        // 1. Select appropriate blueprint (canvas print)
        // 2. Select print provider
        // 3. Map variants to available sizes
        // 4. Set prices properly

        const printifyProduct = {
          title: productData.title,
          description: productData.description || '',
          blueprint_id: 19, // Canvas print blueprint
          print_provider_id: 1, // Example provider
          variants: [
            {
              id: 0, // Will be assigned by Printify
              price: Math.round(productData.basePrice * 100), // Convert to cents
              is_enabled: true,
            },
          ],
          print_areas: [
            {
              variant_ids: [0],
              placeholders: [
                {
                  position: 'front',
                  images: [
                    {
                      id: imageUpload.id,
                      x: 0.5,
                      y: 0.5,
                      scale: 1,
                      angle: 0,
                    },
                  ],
                },
              ],
            },
          ],
        };

        const createdProduct = await printifyClient.createProduct(printifyProduct);
        podProductId = createdProduct.id;

        console.log('Printify product created:', podProductId);
      } catch (error: any) {
        console.error('Printify error:', error);
        return NextResponse.json(
          { error: `Printify error: ${error.message}` },
          { status: 500 }
        );
      }
    } else if (podService === 'printful') {
      try {
        // Create product in Printful
        // Note: Printful API structure is different from Printify
        // This is a simplified example

        const printfulProduct = {
          sync_product: {
            name: productData.title,
            thumbnail: variant.imageUrl,
          },
          sync_variants: [
            {
              retail_price: productData.basePrice.toFixed(2),
              variant_id: 1, // Example variant ID - would need to map properly
              files: [
                {
                  url: variant.imageUrl,
                },
              ],
            },
          ],
        };

        const createdProduct = await printfulClient.createSyncProduct(printfulProduct);
        podProductId = createdProduct.id?.toString() || null;

        console.log('Printful product created:', podProductId);
      } catch (error: any) {
        console.error('Printful error:', error);
        return NextResponse.json(
          { error: `Printful error: ${error.message}` },
          { status: 500 }
        );
      }
    }

    // Generate slug from title
    const slug = productData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    // Create product in database
    const product = await prisma.product.create({
      data: {
        title: productData.title,
        description: productData.description || `Beautiful ${variant.variantType.toLowerCase()} artwork, professionally upscaled and ready for print.`,
        slug: `${slug}-${Date.now()}`, // Add timestamp to ensure uniqueness
        uploadId: upload.id,
        collectionId: productData.collectionId,
        orientation: variant.variantType === 'PORTRAIT' ? 'Portrait' : variant.variantType === 'LANDSCAPE' ? 'Landscape' : 'Square',
        basePrice: productData.basePrice,
        status: 'DRAFT', // Products start as draft
        aiGenerated: false,
        tags: productData.tags || '',
        images: {
          create: [
            {
              imageUrl: variant.imageUrl,
              imageType: 'MAIN',
              displayOrder: 0,
              altText: productData.title,
            },
          ],
        },
        sizes: {
          create: generateSizesForDimensions(
            variant.printWidthInches,
            variant.printHeightInches,
            variant.variantType as any
          ),
        },
      },
      include: {
        images: true,
        sizes: true,
      },
    });

    return NextResponse.json({
      success: true,
      product: {
        id: product.id,
        slug: product.slug,
        title: product.title,
      },
      podService,
      podProductId,
    });
  } catch (error: any) {
    console.error('Product creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create product' },
      { status: 500 }
    );
  }
}

// Helper function to generate appropriate sizes based on the upscaled dimensions
function generateSizesForDimensions(
  widthInches: number,
  heightInches: number,
  orientation: 'PORTRAIT' | 'LANDSCAPE' | 'SQUARE' | 'ORIGINAL'
) {
  const aspectRatio = widthInches / heightInches;

  // Generate 3-4 size options based on the original dimensions
  const sizes = [];

  if (orientation === 'SQUARE') {
    const baseSize = Math.min(widthInches, heightInches);
    sizes.push(
      {
        sizeName: `${Math.round(baseSize * 0.5)}"×${Math.round(baseSize * 0.5)}"`,
        widthInches: Math.round(baseSize * 0.5),
        heightInches: Math.round(baseSize * 0.5),
        priceAdjustment: 0,
        enabled: true,
      },
      {
        sizeName: `${Math.round(baseSize * 0.75)}"×${Math.round(baseSize * 0.75)}"`,
        widthInches: Math.round(baseSize * 0.75),
        heightInches: Math.round(baseSize * 0.75),
        priceAdjustment: 15,
        enabled: true,
      },
      {
        sizeName: `${Math.round(baseSize)}"×${Math.round(baseSize)}"`,
        widthInches: Math.round(baseSize),
        heightInches: Math.round(baseSize),
        priceAdjustment: 30,
        enabled: true,
      }
    );
  } else if (orientation === 'PORTRAIT' || aspectRatio < 1) {
    // Portrait sizes
    sizes.push(
      {
        sizeName: '12"×16"',
        widthInches: 12,
        heightInches: 16,
        priceAdjustment: 0,
        enabled: true,
      },
      {
        sizeName: '16"×20"',
        widthInches: 16,
        heightInches: 20,
        priceAdjustment: 20,
        enabled: true,
      },
      {
        sizeName: '18"×24"',
        widthInches: 18,
        heightInches: 24,
        priceAdjustment: 30,
        enabled: true,
      },
      {
        sizeName: '24"×36"',
        widthInches: 24,
        heightInches: 36,
        priceAdjustment: 50,
        enabled: widthInches >= 24 && heightInches >= 36,
      }
    );
  } else {
    // Landscape sizes
    sizes.push(
      {
        sizeName: '16"×12"',
        widthInches: 16,
        heightInches: 12,
        priceAdjustment: 0,
        enabled: true,
      },
      {
        sizeName: '20"×16"',
        widthInches: 20,
        heightInches: 16,
        priceAdjustment: 20,
        enabled: true,
      },
      {
        sizeName: '24"×18"',
        widthInches: 24,
        heightInches: 18,
        priceAdjustment: 30,
        enabled: true,
      },
      {
        sizeName: '36"×24"',
        widthInches: 36,
        heightInches: 24,
        priceAdjustment: 50,
        enabled: widthInches >= 36 && heightInches >= 24,
      }
    );
  }

  return sizes.filter((s) => s.enabled);
}
