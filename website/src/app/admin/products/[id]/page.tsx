import Link from 'next/link';
import Image from 'next/image';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/middleware/adminAuth';
import { notFound } from 'next/navigation';
import ProductEditForm from '@/components/admin/ProductEditForm';

export default async function AdminProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;

  // Fetch product with all relations
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      collection: true,
      images: {
        orderBy: { displayOrder: 'asc' },
      },
      sizes: {
        orderBy: { priceAdjustment: 'asc' },
      },
      _count: {
        select: {
          reviews: true,
          orderItems: true,
          wishlistItems: true,
        },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Fetch all collections for the dropdown
  const collections = await prisma.collection.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link
              href="/admin/products"
              className="text-charcoal/60 hover:text-charcoal"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-3xl font-bold text-charcoal">Edit Product</h1>
          </div>
          <p className="text-charcoal/70">{product.title}</p>
        </div>

        <Link
          href={`/products/${product.slug}`}
          target="_blank"
          className="px-6 py-3 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-colors"
        >
          View Live →
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Status</p>
          <p className={`text-2xl font-bold ${
            product.status === 'ACTIVE' ? 'text-green-600' :
            product.status === 'DRAFT' ? 'text-yellow-600' :
            'text-charcoal/40'
          }`}>
            {product.status}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Reviews</p>
          <p className="text-2xl font-bold text-charcoal">
            {product._count.reviews}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Sales</p>
          <p className="text-2xl font-bold text-charcoal">
            {product._count.orderItems}
          </p>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <p className="text-sm text-charcoal/60">Wishlisted</p>
          <p className="text-2xl font-bold text-charcoal">
            {product._count.wishlistItems}
          </p>
        </div>
      </div>

      {/* Images Preview */}
      {product.images.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-charcoal mb-4">Product Images</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {product.images.map((image) => (
              <div key={image.id} className="relative aspect-square bg-charcoal/5 rounded-lg overflow-hidden">
                <Image
                  src={image.imageUrl}
                  alt={image.altText || product.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
                <div className="absolute top-2 left-2">
                  <span className="px-2 py-1 bg-charcoal/80 text-white text-xs rounded">
                    {image.imageType}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Form */}
      <ProductEditForm product={product} collections={collections} />

      {/* Sizes */}
      {product.sizes.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-charcoal mb-4">Available Sizes</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-charcoal/5">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-charcoal">Size</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-charcoal">Dimensions</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-charcoal">Price Adjustment</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold text-charcoal">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10">
                {product.sizes.map((size) => (
                  <tr key={size.id}>
                    <td className="px-4 py-3 font-medium text-charcoal">{size.sizeName}</td>
                    <td className="px-4 py-3 text-charcoal/70">
                      {parseFloat(size.widthInches.toString())} × {parseFloat(size.heightInches.toString())}"
                    </td>
                    <td className="px-4 py-3 text-charcoal/70">
                      +${parseFloat(size.priceAdjustment.toString()).toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        size.enabled
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {size.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-bold text-charcoal mb-4">Metadata</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-charcoal/60">Product ID</p>
            <p className="font-mono text-charcoal">{product.id}</p>
          </div>
          <div>
            <p className="text-charcoal/60">Slug</p>
            <p className="font-mono text-charcoal">{product.slug}</p>
          </div>
          <div>
            <p className="text-charcoal/60">Created</p>
            <p className="text-charcoal">
              {new Date(product.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <div>
            <p className="text-charcoal/60">Last Updated</p>
            <p className="text-charcoal">
              {new Date(product.updatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          {product.aiGenerated && (
            <div>
              <p className="text-charcoal/60">AI Generated</p>
              <p className="text-charcoal">Yes</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
