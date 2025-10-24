import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import ProductDetailClient from '@/components/products/ProductDetailClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug, status: 'ACTIVE' },
    include: {
      collection: {
        select: {
          name: true,
          slug: true,
        },
      },
      images: {
        orderBy: { displayOrder: 'asc' },
      },
      sizes: {
        where: { enabled: true },
        orderBy: { widthInches: 'asc' },
      },
    },
  });

  return product;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetailClient product={product} />
    </Suspense>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="animate-pulse">
            <div className="aspect-square bg-charcoal/10 rounded-lg mb-4"></div>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square bg-charcoal/10 rounded-lg"></div>
              ))}
            </div>
          </div>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-charcoal/10 rounded w-1/4"></div>
            <div className="h-8 bg-charcoal/10 rounded w-3/4"></div>
            <div className="h-6 bg-charcoal/10 rounded w-1/2"></div>
            <div className="h-20 bg-charcoal/10 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
