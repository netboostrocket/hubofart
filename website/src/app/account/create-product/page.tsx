'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';

interface UpscaledVariant {
  id: string;
  variantType: string;
  imageUrl: string;
  width: number;
  height: number;
  printWidthInches: number;
  printHeightInches: number;
}

interface Upload {
  id: string;
  title: string | null;
  description: string | null;
  tags: string;
  upscaledVariants: UpscaledVariant[];
}

export default function CreateProductPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const uploadId = searchParams?.get('uploadId');

  const [upload, setUpload] = useState<Upload | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  // Form state
  const [productTitle, setProductTitle] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productTags, setProductTags] = useState('');
  const [basePrice, setBasePrice] = useState(89);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [podService, setPodService] = useState<'printify' | 'printful'>('printify');
  const [collectionId, setCollectionId] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated' && uploadId) {
      fetchUpload();
    }
  }, [status, uploadId]);

  const fetchUpload = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/uploads/${uploadId}/status`);

      if (!response.ok) {
        throw new Error('Failed to fetch upload');
      }

      const data = await response.json();
      const uploadData = data.upload;

      setUpload(uploadData);
      setProductTitle(uploadData.title || 'Untitled Artwork');
      setProductDescription(uploadData.description || '');
      setProductTags(uploadData.tags || '');

      // Auto-select first variant
      if (uploadData.upscaledVariants.length > 0) {
        setSelectedVariant(uploadData.upscaledVariants[0].id);
      }
    } catch (error) {
      console.error('Error fetching upload:', error);
      alert('Failed to load upload');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async () => {
    if (!selectedVariant) {
      alert('Please select a variant');
      return;
    }

    if (!productTitle.trim()) {
      alert('Please enter a product title');
      return;
    }

    try {
      setCreating(true);

      const response = await fetch('/api/products/create-from-upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uploadId,
          variantId: selectedVariant,
          podService,
          productData: {
            title: productTitle,
            description: productDescription,
            tags: productTags,
            basePrice,
            collectionId: collectionId || null,
          },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create product');
      }

      const data = await response.json();

      alert('Product created successfully!');
      router.push(`/products/${data.product.slug}`);
    } catch (error: any) {
      console.error('Error creating product:', error);
      alert(error.message || 'Failed to create product');
    } finally {
      setCreating(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-warm-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-vibrant-orange border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-charcoal/70">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!upload) {
    return (
      <div className="min-h-screen bg-warm-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-charcoal/70">Upload not found</p>
          </div>
        </div>
      </div>
    );
  }

  const selectedVariantData = upload.upscaledVariants.find(
    (v) => v.id === selectedVariant
  );

  return (
    <div className="min-h-screen bg-warm-white py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-secondary text-4xl font-bold text-charcoal mb-2">
            Create Product
          </h1>
          <p className="text-charcoal/70">
            Turn your upscaled artwork into a sellable product
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Image Preview */}
          <div>
            <div className="bg-white rounded-lg border border-charcoal/10 p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-charcoal mb-4">Preview</h3>

              {selectedVariantData && (
                <div className="space-y-4">
                  <div className="relative aspect-square bg-charcoal/5 rounded-lg overflow-hidden">
                    <Image
                      src={selectedVariantData.imageUrl}
                      alt={productTitle}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-charcoal/60">Variant:</span>
                      <span className="font-semibold capitalize">
                        {selectedVariantData.variantType.toLowerCase()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-charcoal/60">Dimensions:</span>
                      <span className="font-semibold">
                        {selectedVariantData.width} × {selectedVariantData.height}px
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-charcoal/60">Print Size:</span>
                      <span className="font-semibold">
                        {selectedVariantData.printWidthInches.toFixed(1)}" ×{' '}
                        {selectedVariantData.printHeightInches.toFixed(1)}"
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Product Form */}
          <div className="space-y-6">
            {/* Select Variant */}
            <div className="bg-white rounded-lg border border-charcoal/10 p-6">
              <label className="block text-sm font-semibold text-charcoal mb-3">
                Select Variant
              </label>
              <div className="grid grid-cols-2 gap-3">
                {upload.upscaledVariants.map((variant) => (
                  <button
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant.id)}
                    className={`relative aspect-video rounded-lg border-2 overflow-hidden transition-all ${
                      selectedVariant === variant.id
                        ? 'border-vibrant-orange'
                        : 'border-charcoal/20 hover:border-charcoal/40'
                    }`}
                  >
                    <Image
                      src={variant.imageUrl}
                      alt={variant.variantType}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs py-1 px-2 capitalize">
                      {variant.variantType.toLowerCase()}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Product Details */}
            <div className="bg-white rounded-lg border border-charcoal/10 p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-charcoal/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-vibrant-orange"
                  placeholder="Enter product title"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  Description
                </label>
                <textarea
                  value={productDescription}
                  onChange={(e) => setProductDescription(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-charcoal/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-vibrant-orange"
                  placeholder="Describe your artwork..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={productTags}
                  onChange={(e) => setProductTags(e.target.value)}
                  className="w-full px-4 py-2 border border-charcoal/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-vibrant-orange"
                  placeholder="abstract, modern, colorful"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  Base Price ($)
                </label>
                <input
                  type="number"
                  value={basePrice}
                  onChange={(e) => setBasePrice(parseInt(e.target.value))}
                  min="10"
                  step="5"
                  className="w-full px-4 py-2 border border-charcoal/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-vibrant-orange"
                />
              </div>
            </div>

            {/* POD Service Selection */}
            <div className="bg-white rounded-lg border border-charcoal/10 p-6">
              <label className="block text-sm font-semibold text-charcoal mb-3">
                Print-on-Demand Service
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPodService('printify')}
                  className={`px-4 py-3 rounded-lg border-2 font-semibold transition-all ${
                    podService === 'printify'
                      ? 'border-vibrant-orange bg-vibrant-orange/5 text-vibrant-orange'
                      : 'border-charcoal/20 text-charcoal/70 hover:border-charcoal/40'
                  }`}
                >
                  Printify
                </button>
                <button
                  onClick={() => setPodService('printful')}
                  className={`px-4 py-3 rounded-lg border-2 font-semibold transition-all ${
                    podService === 'printful'
                      ? 'border-vibrant-orange bg-vibrant-orange/5 text-vibrant-orange'
                      : 'border-charcoal/20 text-charcoal/70 hover:border-charcoal/40'
                  }`}
                >
                  Printful
                </button>
              </div>
            </div>

            {/* Create Button */}
            <button
              onClick={handleCreateProduct}
              disabled={creating || !selectedVariant}
              className="w-full px-6 py-4 bg-green-600 text-white text-lg font-bold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  Creating Product...
                </span>
              ) : (
                'Create Product'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
