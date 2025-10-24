'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

interface WishlistItem {
  id: string;
  productId: string;
  addedAt: string;
  notes: string | null;
  product: {
    id: string;
    title: string;
    slug: string;
    basePrice: string;
    status: string;
    images: Array<{
      imageUrl: string;
      altText: string | null;
    }>;
    collection: {
      name: string;
    } | null;
  };
}

export default function WishlistPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin?callbackUrl=/account/wishlist');
    } else if (status === 'authenticated') {
      fetchWishlist();
    }
  }, [status, router]);

  const fetchWishlist = async () => {
    try {
      const response = await fetch('/api/wishlist');
      const data = await response.json();

      if (response.ok) {
        setItems(data.items || []);
      } else {
        setError(data.error || 'Failed to load wishlist');
      }
    } catch (err) {
      setError('Failed to load wishlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId: string) => {
    try {
      const response = await fetch('/api/wishlist', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });

      if (response.ok) {
        setItems(items.filter(item => item.productId !== productId));
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to remove item');
      }
    } catch (err) {
      setError('Failed to remove item');
    }
  };

  const addToCart = async (productId: string) => {
    // This would integrate with your cart system
    alert('Add to cart functionality - to be implemented');
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-warm-gray flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-charcoal/60">Loading your wishlist...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Header */}
      <div className="bg-white border-b border-warm-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-charcoal">My Wishlist</h1>
              <p className="text-charcoal/70 mt-1">
                {items.length} {items.length === 1 ? 'item' : 'items'} saved
              </p>
            </div>
            <Link
              href="/account"
              className="text-vibrant-orange hover:text-deep-orange font-semibold"
            >
              ← Back to Account
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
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
            <h3 className="font-secondary text-2xl font-bold text-charcoal mb-2">
              Your Wishlist is Empty
            </h3>
            <p className="text-charcoal/70 mb-8">
              Start adding your favorite artwork to keep track of pieces you love
            </p>
            <Link
              href="/products"
              className="inline-block px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
            >
              Browse Artwork
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const mainImage = item.product.images[0];
              const isAvailable = item.product.status === 'ACTIVE';

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Image */}
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="relative w-full md:w-64 aspect-square md:aspect-auto flex-shrink-0"
                    >
                      {mainImage ? (
                        <Image
                          src={mainImage.imageUrl}
                          alt={mainImage.altText || item.product.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 256px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-warm-gray">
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
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                      )}

                      {!isAvailable && (
                        <div className="absolute inset-0 bg-charcoal/80 flex items-center justify-center">
                          <span className="text-white font-semibold px-4 py-2 bg-red-600 rounded-lg">
                            Unavailable
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Content */}
                    <div className="flex-1 p-6 flex flex-col">
                      <div className="flex-1">
                        <Link
                          href={`/products/${item.product.slug}`}
                          className="block group"
                        >
                          <h3 className="text-xl font-bold text-charcoal group-hover:text-vibrant-orange transition-colors mb-2">
                            {item.product.title}
                          </h3>
                        </Link>

                        {item.product.collection && (
                          <p className="text-sm text-charcoal/60 mb-3">
                            {item.product.collection.name}
                          </p>
                        )}

                        <p className="text-2xl font-bold text-vibrant-orange mb-4">
                          ${parseFloat(item.product.basePrice).toFixed(2)}
                        </p>

                        {item.notes && (
                          <div className="mb-4 p-3 bg-charcoal/5 rounded-lg">
                            <p className="text-sm text-charcoal/70">
                              <span className="font-semibold">Note:</span> {item.notes}
                            </p>
                          </div>
                        )}

                        <p className="text-xs text-charcoal/50">
                          Added {new Date(item.addedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-charcoal/10">
                        {isAvailable && (
                          <>
                            <Link
                              href={`/products/${item.product.slug}`}
                              className="px-6 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
                            >
                              View Details
                            </Link>
                            <button
                              onClick={() => addToCart(item.product.id)}
                              className="px-6 py-2 bg-charcoal text-white rounded-lg font-semibold hover:bg-charcoal/80 transition-colors"
                            >
                              Add to Cart
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => removeFromWishlist(item.product.id)}
                          className="px-4 py-2 text-red-600 hover:text-red-700 font-semibold"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info Section */}
        {items.length > 0 && (
          <div className="mt-12 bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-8 text-white">
            <h2 className="font-secondary text-2xl font-bold mb-4">
              Share Your Wishlist
            </h2>
            <p className="text-white/90 mb-4">
              Love these pieces? Share your wishlist with friends and family, or create a gift registry for special occasions.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/registry"
                className="px-6 py-3 bg-white text-vibrant-orange rounded-lg font-semibold hover:bg-white/90 transition-colors"
              >
                Create Gift Registry
              </Link>
              <Link
                href="/products"
                className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/30 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
