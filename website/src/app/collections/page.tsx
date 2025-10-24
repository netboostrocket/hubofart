import Image from 'next/image';
import Link from 'next/link';
import prisma from '@/lib/prisma';

export const metadata = {
  title: 'Art Collections - Hub of Art',
  description: 'Explore our curated collections of contemporary art. From Neo-Renaissance to Urban Expressionism, discover artwork that speaks to your style.',
};

export default async function CollectionsPage() {
  // Fetch collections from database
  const collections = await prisma.collection.findMany({
    include: {
      _count: {
        select: {
          products: true,
        },
      },
    },
    orderBy: { displayOrder: 'asc' },
  });

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-charcoal to-charcoal/90 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-secondary text-5xl md:text-6xl font-bold mb-6">
            Our Collections
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            Curated artwork from the Hub of Art collective. Each collection tells a unique story,
            bringing together pieces that share a common vision and aesthetic.
          </p>
        </div>
      </div>

      {/* Collections Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.slug}`}
              className="group bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
            >
              {/* Collection Image */}
              <div className="relative h-64 overflow-hidden bg-warm-gray">
                {collection.imageUrl ? (
                  <Image
                    src={collection.imageUrl}
                    alt={collection.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-vibrant-orange/10 to-deep-orange/10">
                    <svg
                      className="w-16 h-16 text-charcoal/20"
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
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent"></div>

                {/* Product Count Badge */}
                <div className="absolute top-4 right-4 bg-vibrant-orange text-white px-3 py-1 rounded-full text-sm font-semibold">
                  {collection._count.products} pieces
                </div>
              </div>

              {/* Collection Info */}
              <div className="p-6">
                <h2 className="font-secondary text-2xl font-bold text-charcoal mb-2 group-hover:text-vibrant-orange transition-colors">
                  {collection.name}
                </h2>
                <p className="text-charcoal/70 mb-4 line-clamp-2">
                  {collection.description}
                </p>
                <div className="flex items-center gap-2 text-vibrant-orange font-semibold group-hover:gap-3 transition-all">
                  <span>Explore Collection</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 text-center bg-white rounded-lg p-12 shadow-md">
          <h2 className="font-secondary text-3xl font-bold text-charcoal mb-4">
            Can't Decide?
          </h2>
          <p className="text-charcoal/70 mb-8 max-w-2xl mx-auto">
            Browse all our artwork in one place and use our advanced filters to find exactly what you're looking for.
          </p>
          <Link
            href="/products"
            className="inline-block px-8 py-4 bg-vibrant-orange text-white rounded-lg font-bold text-lg hover:bg-deep-orange transition-all"
          >
            View All Artwork
          </Link>
        </div>
      </div>
    </div>
  );
}
