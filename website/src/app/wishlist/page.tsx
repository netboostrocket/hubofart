'use client';

import { useWishlist } from '@/lib/WishlistContext';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, itemCount, removeFromWishlist, clearWishlist, isLoading } = useWishlist();
  const [sortBy, setSortBy] = useState('recent');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/wishlist');
    }
  }, [status, router]);

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen bg-warm-gray py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-charcoal/10 rounded w-48 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white rounded-lg p-4">
                  <div className="aspect-square bg-charcoal/10 rounded mb-4"></div>
                  <div className="h-4 bg-charcoal/10 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-charcoal/10 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleRemove = async (itemId: string) => {
    const success = await removeFromWishlist(itemId);
    if (!success) {
      alert('Failed to remove item');
    }
  };

  const handleClearAll = async () => {
    if (window.confirm('Are you sure you want to clear your entire wishlist?')) {
      const success = await clearWishlist();
      if (!success) {
        alert('Failed to clear wishlist');
      }
    }
  };

  // Sort items
  const sortedItems = [...items].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      case 'price-low':
        return parseFloat(a.product.basePrice.toString()) - parseFloat(b.product.basePrice.toString());
      case 'price-high':
        return parseFloat(b.product.basePrice.toString()) - parseFloat(a.product.basePrice.toString());
      case 'name':
        return a.product.title.localeCompare(b.product.title);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-warm-gray py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-secondary text-4xl font-bold text-charcoal mb-2">
              My Wishlist
            </h1>
            <p className="text-charcoal/70">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} saved
            </p>
          </div>

          {itemCount > 0 && (
            <div className="flex items-center gap-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange text-sm"
              >
                <option value="recent">Recently Added</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>

              <button
                onClick={handleClearAll}
                className="px-4 py-2 text-sm text-red-600 hover:text-red-800 font-semibold transition-colors"
              >
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {itemCount === 0 && (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <svg
              className="w-24 h-24 text-charcoal/30 mx-auto mb-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <h2 className="font-secondary text-2xl font-bold text-charcoal mb-3">
              Your Wishlist is Empty
            </h2>
            <p className="text-charcoal/70 mb-8">
              Start building your dream collection by saving your favorite artworks
            </p>
            <Link
              href="/products"
              className="inline-block px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
            >
              Explore Artwork
            </Link>
          </div>
        )}

        {/* Wishlist Grid */}
        {itemCount > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedItems.map((item) => {
              const mainImage = item.product.images[0];
              const minSize = item.product.sizes[0];
              const price = minSize
                ? parseFloat(item.product.basePrice.toString()) +
                  parseFloat(minSize.priceAdjustment.toString())
                : parseFloat(item.product.basePrice.toString());

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow group"
                >
                  <Link href={`/products/${item.product.slug}`} className="block relative aspect-square overflow-hidden">
                    {mainImage ? (
                      <Image
                        src={mainImage.imageUrl}
                        alt={mainImage.altText || item.product.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-charcoal/10 flex items-center justify-center">
                        <span className="text-charcoal/40">No Image</span>
                      </div>
                    )}

                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleRemove(item.id);
                      }}
                      className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-10"
                    >
                      <svg className="w-6 h-6 text-vibrant-orange" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </Link>

                  <div className="p-4">
                    <Link href={`/products/${item.product.slug}`}>
                      <h3 className="font-bold text-lg text-charcoal mb-2 hover:text-vibrant-orange transition-colors line-clamp-1">
                        {item.product.title}
                      </h3>
                    </Link>

                    {item.product.collection && (
                      <p className="text-sm text-charcoal/60 mb-3">
                        {item.product.collection.name}
                      </p>
                    )}

                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm text-charcoal/60">Starting at</p>
                        <p className="text-xl font-bold text-charcoal">
                          ${price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/products/${item.product.slug}`}
                      className="block w-full px-4 py-3 bg-vibrant-orange text-white text-center rounded-lg font-semibold hover:bg-deep-orange transition-all"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {itemCount > 0 && (
          <div className="mt-12 bg-white rounded-lg shadow-md p-6 text-center">
            <h3 className="font-bold text-lg text-charcoal mb-2">
              Love Your Collection?
            </h3>
            <p className="text-charcoal/70 mb-4">
              Share your wishlist with friends and family
            </p>
            <button className="px-6 py-3 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-all">
              Share Wishlist (Coming Soon)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
