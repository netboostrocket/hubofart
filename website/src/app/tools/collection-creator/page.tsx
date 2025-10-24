'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';

interface Product {
  id: string;
  title: string;
  slug: string;
  basePrice: number;
  images: Array<{
    imageUrl: string;
    altText: string | null;
  }>;
  collection: {
    name: string;
  } | null;
}

export default function CollectionCreatorPage() {
  const { data: session } = useSession();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [collectionName, setCollectionName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data.products || []);
      setLoading(false);
    } catch (err) {
      setError('Failed to load products');
      setLoading(false);
    }
  };

  const toggleProduct = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const saveCollection = async () => {
    if (!collectionName.trim()) {
      setError('Please enter a collection name');
      return;
    }

    if (selectedProducts.size === 0) {
      setError('Please select at least one product');
      return;
    }

    if (!session) {
      setError('Please sign in to save collections');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch('/api/user/collections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: collectionName,
          productIds: Array.from(selectedProducts),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save collection');
      }

      setSuccess('Collection saved successfully!');
      setCollectionName('');
      setSelectedProducts(new Set());

      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError('Failed to save collection');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-charcoal to-charcoal/90 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-secondary text-4xl md:text-5xl font-bold mb-4">
            Collection Creator
          </h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Curate your own personalized art collection. Select pieces that speak to you and save them for later.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Collection Name Input */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            <div className="flex-1">
              <label htmlFor="collectionName" className="block text-sm font-semibold text-charcoal mb-2">
                Collection Name
              </label>
              <input
                type="text"
                id="collectionName"
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                placeholder="My Favorite Art"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="text-sm">
                <span className="font-semibold text-charcoal">
                  {selectedProducts.size}
                </span>
                <span className="text-charcoal/60"> pieces selected</span>
              </div>

              <button
                onClick={saveCollection}
                disabled={saving || !session}
                className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save Collection'}
              </button>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
              {success}
            </div>
          )}

          {!session && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm">
              <Link href="/api/auth/signin" className="font-semibold hover:underline">
                Sign in
              </Link>{' '}
              to save your collections
            </div>
          )}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-16">
            <div className="inline-block w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-charcoal/60">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl">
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
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <h3 className="font-secondary text-2xl font-bold text-charcoal mb-2">
              No Products Available
            </h3>
            <p className="text-charcoal/70">
              Check back soon for new artwork!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => {
              const isSelected = selectedProducts.has(product.id);
              const mainImage = product.images[0];

              return (
                <div
                  key={product.id}
                  onClick={() => toggleProduct(product.id)}
                  className={`bg-white rounded-lg overflow-hidden shadow-md cursor-pointer transition-all ${
                    isSelected
                      ? 'ring-4 ring-vibrant-orange shadow-xl'
                      : 'hover:shadow-lg'
                  }`}
                >
                  {/* Image */}
                  <div className="relative aspect-square bg-warm-gray">
                    {mainImage ? (
                      <Image
                        src={mainImage.imageUrl}
                        alt={mainImage.altText || product.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                        className="object-cover"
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
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    )}

                    {/* Selection Indicator */}
                    <div
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-vibrant-orange text-white scale-110'
                          : 'bg-white/80 text-charcoal'
                      }`}
                    >
                      {isSelected ? (
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-charcoal mb-1 line-clamp-1">
                      {product.title}
                    </h3>
                    {product.collection && (
                      <p className="text-xs text-charcoal/60 mb-2">
                        {product.collection.name}
                      </p>
                    )}
                    <p className="text-vibrant-orange font-bold">
                      ${parseFloat(product.basePrice.toString()).toFixed(2)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-12 bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-8 text-white">
          <h2 className="font-secondary text-2xl font-bold mb-4">
            How to Use the Collection Creator
          </h2>
          <ul className="space-y-2 text-white/90">
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Click on any artwork to add it to your collection</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Give your collection a memorable name</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Save your collection to access it anytime from your account</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Create multiple collections for different rooms or occasions</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
