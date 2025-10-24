import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; collection?: string; page?: string }>;
}) {
  await requireAdmin();

  // Await searchParams in Next.js 15
  const params = await searchParams;

  const page = parseInt(params.page || '1');
  const perPage = 20;
  const skip = (page - 1) * perPage;

  // Build where clause
  const where: any = {};

  if (params.search) {
    where.OR = [
      { title: { contains: params.search } },
      { description: { contains: params.search } },
    ];
  }

  if (params.status) {
    where.status = params.status;
  }

  if (params.collection) {
    where.collectionId = params.collection;
  }

  // Fetch products
  const [products, totalCount, collections] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        collection: true,
        images: {
          where: { imageType: 'MAIN' },
          take: 1,
        },
        _count: {
          select: {
            reviews: true,
            orderItems: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: perPage,
    }),
    prisma.product.count({ where }),
    prisma.collection.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / perPage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-charcoal">Products</h1>
          <p className="text-charcoal/70">Manage your product catalog</p>
        </div>

        <Link
          href="/admin/products/new"
          className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
        >
          + Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <form className="flex flex-wrap gap-4">
          <input
            type="text"
            name="search"
            placeholder="Search products..."
            defaultValue={params.search}
            className="flex-1 min-w-[200px] px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />

          <select
            name="status"
            defaultValue={params.status || ''}
            className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            name="collection"
            defaultValue={params.collection || ''}
            className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          >
            <option value="">All Collections</option>
            {collections.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="px-6 py-2 bg-charcoal text-white rounded-lg font-semibold hover:bg-charcoal/80 transition-colors"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Total Products</p>
          <p className="text-2xl font-bold text-charcoal">{totalCount}</p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Active</p>
          <p className="text-2xl font-bold text-green-600">
            {await prisma.product.count({ where: { status: 'ACTIVE' } })}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Draft</p>
          <p className="text-2xl font-bold text-yellow-600">
            {await prisma.product.count({ where: { status: 'DRAFT' } })}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Archived</p>
          <p className="text-2xl font-bold text-charcoal/40">
            {await prisma.product.count({ where: { status: 'ARCHIVED' } })}
          </p>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-charcoal/5 border-b border-charcoal/10">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Product
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Collection
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Price
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Status
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Stock
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-charcoal">
                  Sales
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-charcoal">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-charcoal/60">
                    No products found. Add your first product to get started.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const mainImage = product.images[0];

                  return (
                    <tr key={product.id} className="hover:bg-charcoal/5 transition-colors">
                      <td className="px-6 py-4">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="flex items-center gap-3 group"
                        >
                          <div className="relative w-16 h-16 bg-charcoal/5 rounded-lg overflow-hidden flex-shrink-0">
                            {mainImage ? (
                              <Image
                                src={mainImage.imageUrl}
                                alt={product.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-charcoal/40">
                                <svg
                                  className="w-8 h-8"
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
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-charcoal group-hover:text-vibrant-orange transition-colors truncate">
                              {product.title}
                            </p>
                            <p className="text-sm text-charcoal/60 truncate">
                              {product.slug}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-charcoal/70">
                          {product.collection?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-charcoal">
                          ${parseFloat(product.basePrice.toString()).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            product.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-700'
                              : product.status === 'DRAFT'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-charcoal/10 text-charcoal/60'
                          }`}
                        >
                          {product.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-charcoal/70">
                          {product.stockQuantity}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-charcoal/70">
                          {product._count.orderItems}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                        >
                          Edit →
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-charcoal/10 flex items-center justify-between">
            <p className="text-sm text-charcoal/60">
              Showing {skip + 1} to {Math.min(skip + perPage, totalCount)} of {totalCount}{' '}
              products
            </p>

            <div className="flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={`?page=${page - 1}${params.search ? `&search=${params.search}` : ''}${params.status ? `&status=${params.status}` : ''}`}
                  className="px-4 py-2 border-2 border-charcoal/20 rounded-lg hover:border-vibrant-orange transition-colors text-sm font-semibold"
                >
                  Previous
                </Link>
              )}

              <span className="px-4 py-2 text-sm font-semibold text-charcoal">
                Page {page} of {totalPages}
              </span>

              {page < totalPages && (
                <Link
                  href={`?page=${page + 1}${params.search ? `&search=${params.search}` : ''}${params.status ? `&status=${params.status}` : ''}`}
                  className="px-4 py-2 border-2 border-charcoal/20 rounded-lg hover:border-vibrant-orange transition-colors text-sm font-semibold"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
