'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useWishlist } from '@/lib/WishlistContext';
import WishlistButton from '@/components/wishlist/WishlistButton';

interface ProductDetailClientProps {
  product: any; // Full product with relations
}

const FRAME_OPTIONS = [
  { id: 'no-frame', name: 'No Frame', priceSmall: 0, priceLarge: 0 },
  { id: 'black-frame', name: 'Black Frame', color: '#000000', priceSmall: 25, priceLarge: 45 },
  { id: 'white-frame', name: 'White Frame', color: '#FFFFFF', priceSmall: 25, priceLarge: 45 },
  { id: 'natural-wood', name: 'Natural Wood', color: '#D2B48C', priceSmall: 30, priceLarge: 50 },
  { id: 'walnut', name: 'Walnut Frame', color: '#5C4033', priceSmall: 35, priceLarge: 55 },
];

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [selectedSize, setSelectedSize] = useState<any>(product.sizes[0] || null);
  const [selectedFrame, setSelectedFrame] = useState<any>(FRAME_OPTIONS[0]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Calculate total price
  const calculatePrice = () => {
    let price = parseFloat(product.basePrice.toString());

    if (selectedSize) {
      price += parseFloat(selectedSize.priceAdjustment.toString());
    }

    if (selectedFrame && selectedFrame.id !== 'no-frame') {
      const isLargeSize =
        selectedSize &&
        (parseFloat(selectedSize.widthInches.toString()) >= 24 ||
          parseFloat(selectedSize.heightInches.toString()) >= 24);
      price += isLargeSize ? selectedFrame.priceLarge : selectedFrame.priceSmall;
    }

    return price * quantity;
  };

  const handleAddToCart = async () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }

    if (!session) {
      router.push('/login?callbackUrl=' + encodeURIComponent(`/products/${product.slug}`));
      return;
    }

    setIsAddingToCart(true);

    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          productId: product.id,
          sizeId: selectedSize.id,
          frameType: selectedFrame.id,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add to cart');
      }

      // Success! Show confirmation
      alert(`✓ Added to cart!\n\n${product.title}\nSize: ${selectedSize.sizeName}\nFrame: ${selectedFrame.name}\nQuantity: ${quantity}\nTotal: $${calculatePrice().toFixed(2)}`);

      // Optionally redirect to cart
      // router.push('/cart');
    } catch (error: any) {
      console.error('Add to cart error:', error);
      alert('Failed to add to cart: ' + error.message);
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <nav className="flex text-sm text-charcoal/70">
          <Link href="/" className="hover:text-vibrant-orange">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/products" className="hover:text-vibrant-orange">
            Shop
          </Link>
          {product.collection && (
            <>
              <span className="mx-2">/</span>
              <Link
                href={`/collections/${product.collection.slug}`}
                className="hover:text-vibrant-orange"
              >
                {product.collection.name}
              </Link>
            </>
          )}
          <span className="mx-2">/</span>
          <span className="text-charcoal font-semibold">{product.title}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div>
            {/* Main Image */}
            <div className="relative aspect-square mb-4 rounded-lg overflow-hidden bg-warm-gray">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={product.images[selectedImage].imageUrl}
                  alt={product.images[selectedImage].altText || product.title}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-charcoal/40">
                  No Image
                </div>
              )}

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.featured && (
                  <span className="px-3 py-1 bg-vibrant-orange text-white text-xs font-semibold rounded-full">
                    Featured
                  </span>
                )}
                {product.bestseller && (
                  <span className="px-3 py-1 bg-gold-accent text-white text-xs font-semibold rounded-full">
                    Bestseller
                  </span>
                )}
              </div>

              {/* Wishlist Button */}
              <div className="absolute top-4 right-4">
                <WishlistButton productId={product.id} size="large" />
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image: any, index: number) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === index
                        ? 'border-vibrant-orange'
                        : 'border-transparent hover:border-charcoal/30'
                    }`}
                  >
                    <Image
                      src={image.imageUrl}
                      alt={image.altText || product.title}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {/* Collection */}
            {product.collection && (
              <p className="text-sm text-vibrant-orange font-semibold mb-2 uppercase tracking-wide">
                {product.collection.name}
              </p>
            )}

            {/* Title */}
            <h1 className="font-secondary text-4xl font-bold text-charcoal mb-4">
              {product.title}
            </h1>

            {/* Price */}
            <div className="mb-6">
              <p className="text-3xl font-bold text-charcoal">${calculatePrice().toFixed(2)}</p>
              {selectedSize && (
                <p className="text-sm text-charcoal/60 mt-1">
                  Base: ${parseFloat(product.basePrice.toString()).toFixed(2)}
                  {parseFloat(selectedSize.priceAdjustment.toString()) > 0 &&
                    ` + Size: $${parseFloat(selectedSize.priceAdjustment.toString()).toFixed(2)}`}
                  {selectedFrame &&
                    selectedFrame.id !== 'no-frame' &&
                    ` + Frame: $${
                      parseFloat(selectedSize.widthInches.toString()) >= 24 ||
                      parseFloat(selectedSize.heightInches.toString()) >= 24
                        ? selectedFrame.priceLarge
                        : selectedFrame.priceSmall
                    }`}
                </p>
              )}
            </div>

            {/* Description */}
            <p className="text-charcoal/80 mb-8 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>

            {/* Size Selection */}
            <div className="mb-6">
              <label className="block font-bold text-charcoal mb-3">Select Size</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {product.sizes.map((size: any) => (
                  <button
                    key={size.id}
                    onClick={() => setSelectedSize(size)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedSize?.id === size.id
                        ? 'border-vibrant-orange bg-vibrant-orange/10'
                        : 'border-charcoal/20 hover:border-vibrant-orange'
                    }`}
                  >
                    <p className="font-semibold text-charcoal">{size.sizeName}</p>
                    <p className="text-xs text-charcoal/60">
                      {parseFloat(size.priceAdjustment.toString()) === 0
                        ? 'Included'
                        : `+$${parseFloat(size.priceAdjustment.toString()).toFixed(2)}`}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Frame Selection */}
            <div className="mb-6">
              <label className="block font-bold text-charcoal mb-3">Select Frame</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {FRAME_OPTIONS.map((frame) => (
                  <button
                    key={frame.id}
                    onClick={() => setSelectedFrame(frame)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedFrame?.id === frame.id
                        ? 'border-vibrant-orange bg-vibrant-orange/10'
                        : 'border-charcoal/20 hover:border-vibrant-orange'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {frame.color && (
                        <div
                          className="w-4 h-4 rounded-full border border-charcoal/30"
                          style={{ backgroundColor: frame.color }}
                        />
                      )}
                      <p className="font-semibold text-charcoal text-sm">{frame.name}</p>
                    </div>
                    {frame.id !== 'no-frame' && (
                      <p className="text-xs text-charcoal/60">From +${frame.priceSmall}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <label className="block font-bold text-charcoal mb-3">Quantity</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded border-2 border-charcoal/20 hover:border-vibrant-orange transition-colors font-semibold"
                >
                  −
                </button>
                <span className="font-semibold text-lg w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded border-2 border-charcoal/20 hover:border-vibrant-orange transition-colors font-semibold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={isAddingToCart || !selectedSize}
                className="flex-1 px-8 py-4 bg-vibrant-orange text-white rounded-lg font-semibold text-lg hover:bg-deep-orange transition-all disabled:bg-charcoal/30 disabled:cursor-not-allowed"
              >
                {isAddingToCart ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>

            {/* Product Details */}
            <div className="border-t border-warm-gray pt-6">
              <h3 className="font-bold text-charcoal mb-4">Product Details</h3>
              <dl className="space-y-2 text-sm">
                {product.collection && (
                  <div className="flex justify-between">
                    <dt className="text-charcoal/70">Collection:</dt>
                    <dd className="font-semibold">{product.collection.name}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-charcoal/70">Orientation:</dt>
                  <dd className="font-semibold capitalize">{product.orientation || 'Standard'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/70">Available Sizes:</dt>
                  <dd className="font-semibold">{product.sizes.length} options</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/70">Status:</dt>
                  <dd className="font-semibold text-green-600">In Stock</dd>
                </div>
              </dl>
            </div>

            {/* Tags */}
            {product.tags && (
              <div className="border-t border-warm-gray pt-6 mt-6">
                <h3 className="font-bold text-charcoal mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.split(',').map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-warm-gray text-charcoal rounded-full text-sm"
                    >
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
