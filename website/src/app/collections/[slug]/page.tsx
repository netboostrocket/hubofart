import Image from 'next/image';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import ProductCard from '@/components/ui/ProductCard';
import { notFound } from 'next/navigation';
import CollectionSorter from '@/components/collections/CollectionSorter';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}

export default async function CollectionPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { sort = 'featured' } = await searchParams;

  // Fetch the collection from database
  const collection = await prisma.collection.findUnique({
    where: { slug },
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  if (!collection) {
    notFound();
  }

  // Fetch products for this collection with sorting
  let orderBy: any = { createdAt: 'desc' };

  switch (sort) {
    case 'newest':
      orderBy = { createdAt: 'desc' };
      break;
    case 'price-low':
      orderBy = { basePrice: 'asc' };
      break;
    case 'price-high':
      orderBy = { basePrice: 'desc' };
      break;
    case 'best-selling':
      orderBy = { orderItems: { _count: 'desc' } };
      break;
    case 'featured':
    default:
      orderBy = [{ featured: 'desc' }, { createdAt: 'desc' }];
  }

  const products = await prisma.product.findMany({
    where: {
      collectionId: collection.id,
      status: 'ACTIVE',
    },
    include: {
      images: {
        where: { imageType: 'MAIN' },
        take: 1,
      },
      sizes: true,
      _count: {
        select: {
          reviews: true,
          orderItems: true,
        },
      },
    },
    orderBy,
  });

  // Fetch related collections
  const relatedCollections = await prisma.collection.findMany({
    where: {
      id: { not: collection.id },
    },
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
    orderBy: { displayOrder: 'asc' },
    take: 4,
  });

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-warm-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-charcoal/60">
            <Link href="/" className="hover:text-vibrant-orange transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/collections" className="hover:text-vibrant-orange transition-colors">
              Collections
            </Link>
            <span>/</span>
            <span className="text-charcoal font-semibold">{collection.name}</span>
          </div>
        </div>
      </div>

      {/* Collection Hero */}
      <div className="relative h-80 overflow-hidden">
        {collection.imageUrl ? (
          <Image
            src={collection.imageUrl}
            alt={collection.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-vibrant-orange/20 to-deep-orange/20 flex items-center justify-center">
            <svg
              className="w-32 h-32 text-charcoal/20"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/60 to-charcoal/30"></div>

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white max-w-4xl mx-auto px-4">
            <h1 className="font-secondary text-5xl md:text-6xl font-bold mb-4">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="text-xl md:text-2xl text-white/90 mb-6">
                {collection.description}
              </p>
            )}
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="font-semibold">{products.length} Artworks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Collection Story */}
      {collection.description && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-lg shadow-md p-8 mb-12">
            <h2 className="font-secondary text-3xl font-bold text-charcoal mb-4">
              About This Collection
            </h2>
            <p className="text-charcoal/80 leading-relaxed">
              {collection.description}
            </p>
          </div>
        </div>
      )}

      {/* Sorting and Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="font-secondary text-2xl font-bold text-charcoal">
              Artwork in this Collection
            </h2>
            <p className="text-charcoal/70">
              {products.length} {products.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>

          {/* Sort Dropdown (Client Component) */}
          <CollectionSorter currentSort={sort} />
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => {
              // Transform database product to match ProductCard expected format
              const transformedProduct = {
                id: product.id,
                title: product.title,
                description: product.description,
                slug: product.slug,
                collection: collection.name,
                style: product.style ? [product.style] : [],
                orientation: product.orientation || 'landscape',
                basePrice: parseFloat(product.basePrice.toString()),
                images: product.images.map(img => ({
                  id: img.id,
                  url: img.imageUrl,
                  alt: img.altText || product.title,
                  type: img.imageType.toLowerCase() as 'main' | 'lifestyle' | 'mockup' | 'detail',
                  order: img.displayOrder,
                })),
                sizes: product.sizes.map(size => ({
                  id: size.id,
                  name: size.sizeName,
                  widthInches: parseFloat(size.widthInches.toString()),
                  heightInches: parseFloat(size.heightInches.toString()),
                  priceAdjustment: parseFloat(size.priceAdjustment.toString()),
                  enabled: size.enabled,
                })),
                frames: [], // Frame options would need to be fetched separately
                colors: product.colorPalette ? (product.colorPalette as string[]) : [],
                tags: product.tags.split(',').map(t => t.trim()),
                inStock: product.status === 'ACTIVE',
                featured: product.featured,
                bestseller: product.bestseller,
                newArrival: false,
                rating: 4.5, // Would need to calculate from reviews
                reviewCount: product._count.reviews,
                createdAt: product.createdAt.toISOString(),
              };

              return <ProductCard key={product.id} product={transformedProduct} />;
            })}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-lg">
            <svg className="w-24 h-24 text-charcoal/30 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="font-secondary text-2xl font-bold text-charcoal mb-2">
              No Artwork Yet
            </h3>
            <p className="text-charcoal/70 mb-6">
              We're currently curating pieces for this collection. Check back soon!
            </p>
            <Link
              href="/collections"
              className="inline-block px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
            >
              Explore Other Collections
            </Link>
          </div>
        )}

        {/* Related Collections */}
        {relatedCollections.length > 0 && (
          <div className="mt-16 pt-16 border-t border-warm-gray">
            <h2 className="font-secondary text-3xl font-bold text-charcoal mb-8 text-center">
              Explore More Collections
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedCollections.map((relatedCollection) => (
                <Link
                  key={relatedCollection.id}
                  href={`/collections/${relatedCollection.slug}`}
                  className="group bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all"
                >
                  <div className="relative h-40 overflow-hidden bg-warm-gray">
                    {relatedCollection.imageUrl ? (
                      <Image
                        src={relatedCollection.imageUrl}
                        alt={relatedCollection.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-vibrant-orange/10 to-deep-orange/10">
                        <svg
                          className="w-12 h-12 text-charcoal/20"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-secondary text-lg font-bold text-charcoal group-hover:text-vibrant-orange transition-colors">
                      {relatedCollection.name}
                    </h3>
                    <p className="text-sm text-charcoal/60 mt-1">
                      {relatedCollection._count.products} pieces
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
