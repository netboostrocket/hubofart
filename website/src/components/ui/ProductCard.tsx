'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types/product';
import { useWishlist } from '@/lib/WishlistContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const mainImage = product.images.find((img) => img.type === 'main') || product.images[0];
  const startingPrice = product.basePrice;
  const { addToWishlist, removeFromWishlist, isInWishlist, items } = useWishlist();
  const inWishlist = isInWishlist(product.id);

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (inWishlist) {
      // Need to find the wishlist item id
      const wishlistItem = items.find(item => item.productId === product.id);
      if (wishlistItem) {
        await removeFromWishlist(wishlistItem.id);
      }
    } else {
      await addToWishlist(product.id);
    }
  };

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-warm-gray">
        <Image
          src={mainImage.url}
          alt={mainImage.alt}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-500"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.newArrival && (
            <span className="px-3 py-1 bg-vibrant-orange text-white text-xs font-semibold rounded-full">
              New
            </span>
          )}
          {product.bestseller && (
            <span className="px-3 py-1 bg-gold-accent text-white text-xs font-semibold rounded-full">
              Bestseller
            </span>
          )}
        </div>

        {/* Quick Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            className={`p-2 rounded-full shadow-lg transition-all ${
              inWishlist
                ? 'bg-vibrant-orange text-white hover:bg-deep-orange'
                : 'bg-white text-charcoal hover:bg-warm-gray'
            }`}
            onClick={handleWishlistToggle}
            aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <svg className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        </div>

        {/* Out of Stock Overlay */}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-lg">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4">
        {/* Collection */}
        <p className="text-xs text-vibrant-orange font-semibold mb-1 uppercase tracking-wide">
          {product.collection}
        </p>

        {/* Title */}
        <h3 className="font-secondary text-lg font-bold text-charcoal mb-2 line-clamp-1 group-hover:text-vibrant-orange transition-colors">
          {product.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-charcoal/70 mb-3 line-clamp-2">
          {product.description}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${
                  i < Math.floor(product.rating) ? 'text-gold-accent' : 'text-warm-gray'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-charcoal/60">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-sm text-charcoal/60">Starting at</span>
            <p className="text-xl font-bold text-charcoal">
              ${startingPrice}
            </p>
          </div>
          <span className="text-xs text-charcoal/60">{product.sizes.length} sizes</span>
        </div>
      </div>
    </Link>
  );
}
