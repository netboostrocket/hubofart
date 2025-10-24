import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminCollectionsPage() {
  await requireAdmin();

  // Fetch collections with product counts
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-charcoal">Collections</h1>
          <p className="text-charcoal/70">Organize your products into collections</p>
        </div>

        <Link
          href="/admin/collections/new"
          className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
        >
          + New Collection
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Collections</p>
          <p className="text-2xl font-bold text-charcoal">{collections.length}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Products</p>
          <p className="text-2xl font-bold text-blue-600">
            {collections.reduce((sum, c) => sum + c._count.products, 0)}
          </p>
        </div>
      </div>

      {/* Collections Grid */}
      {collections.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <svg
            className="w-16 h-16 text-charcoal/30 mx-auto mb-4"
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
          <h3 className="text-xl font-bold text-charcoal mb-2">No collections yet</h3>
          <p className="text-charcoal/60 mb-6">
            Create your first collection to organize products
          </p>
          <Link
            href="/admin/collections/new"
            className="inline-block px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
          >
            Create First Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection) => (
            <div
              key={collection.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
            >
              {/* Collection Image */}
              <div className="relative aspect-video bg-gradient-to-br from-vibrant-orange/10 to-deep-orange/10 overflow-hidden">
                {collection.imageUrl ? (
                  <Image
                    src={collection.imageUrl}
                    alt={collection.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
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
              </div>

              {/* Collection Info */}
              <div className="p-6">
                <Link
                  href={`/admin/collections/${collection.id}`}
                  className="group-hover:text-vibrant-orange transition-colors"
                >
                  <h3 className="text-xl font-bold text-charcoal mb-2">{collection.name}</h3>
                </Link>

                {collection.description && (
                  <p className="text-sm text-charcoal/60 mb-4 line-clamp-2">
                    {collection.description}
                  </p>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-charcoal/10">
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-charcoal/40"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span className="text-sm font-semibold text-charcoal">
                      {collection._count.products} products
                    </span>
                  </div>

                  <Link
                    href={`/admin/collections/${collection.id}`}
                    className="text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                  >
                    Edit →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Info */}
      <div className="bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-6 text-white">
        <h3 className="text-xl font-bold mb-2">Collections Help</h3>
        <p className="text-white/90 text-sm">
          Collections help organize your products and make it easier for customers to browse. You
          can assign products to collections when creating them, or use the AI generator which
          automatically suggests collections based on artwork style.
        </p>
      </div>
    </div>
  );
}
