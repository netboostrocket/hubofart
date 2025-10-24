'use client';

import { useCart } from '@/lib/CartContext';
import Image from 'next/image';
import Link from 'next/link';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, subtotal, totalItems } = useCart();

  const shipping = subtotal > 100 ? 0 : 15; // Free shipping over $100
  const tax = subtotal * 0.08; // 8% tax
  const total = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-warm-gray flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <svg className="w-24 h-24 text-charcoal/30 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h1 className="font-secondary text-3xl font-bold text-charcoal mb-4">
            Your Cart is Empty
          </h1>
          <p className="text-charcoal/70 mb-8">
            Looks like you haven't added any artwork to your cart yet.
          </p>
          <Link
            href="/products"
            className="inline-block px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-gray py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-secondary text-4xl font-bold text-charcoal mb-2">
            Shopping Cart
          </h1>
          <p className="text-charcoal/70">
            {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="p-6 border-b border-warm-gray last:border-b-0"
                >
                  <div className="flex gap-6">
                    {/* Product Image */}
                    <div className="relative w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-warm-gray">
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <Link
                            href={`/products/${item.product.slug}`}
                            className="font-secondary text-xl font-bold text-charcoal hover:text-vibrant-orange transition-colors"
                          >
                            {item.product.title}
                          </Link>
                          <p className="text-sm text-vibrant-orange font-semibold mt-1">
                            {item.product.collection}
                          </p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-charcoal/50 hover:text-red-500 transition-colors p-2"
                          aria-label="Remove item"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Size and Frame Info */}
                      <div className="space-y-1 mb-4">
                        <p className="text-sm text-charcoal/70">
                          <span className="font-semibold">Size:</span> {item.size.name} ({item.size.widthInches}" × {item.size.heightInches}")
                        </p>
                        <p className="text-sm text-charcoal/70">
                          <span className="font-semibold">Frame:</span> {item.frame?.name || 'No Frame'}
                        </p>
                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between">
                        {/* Quantity Selector */}
                        <div className="flex items-center gap-3">
                          <label className="text-sm font-semibold text-charcoal">Qty:</label>
                          <div className="flex items-center border-2 border-charcoal/20 rounded">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="px-3 py-1 hover:bg-warm-gray transition-colors"
                            >
                              -
                            </button>
                            <span className="px-4 py-1 font-semibold min-w-[3rem] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="px-3 py-1 hover:bg-warm-gray transition-colors"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <p className="text-xl font-bold text-charcoal">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                          {item.quantity > 1 && (
                            <p className="text-sm text-charcoal/60">
                              ${item.price.toFixed(2)} each
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-6">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-vibrant-orange hover:text-deep-orange font-semibold transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="font-bold text-xl text-charcoal mb-6">Order Summary</h2>

              {/* Summary Lines */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-charcoal/70">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="font-semibold">${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-charcoal/70">
                  <span>Shipping</span>
                  <span className="font-semibold">
                    {shipping === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `$${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>

                {shipping > 0 && (
                  <p className="text-xs text-vibrant-orange">
                    Add ${(100 - subtotal).toFixed(2)} more for free shipping!
                  </p>
                )}

                <div className="flex justify-between text-charcoal/70">
                  <span>Estimated Tax</span>
                  <span className="font-semibold">${tax.toFixed(2)}</span>
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-warm-gray pt-4 mb-6">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-lg text-charcoal">Total</span>
                  <span className="font-bold text-2xl text-charcoal">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout Button */}
              <Link
                href="/checkout"
                className="block w-full px-6 py-4 bg-vibrant-orange text-white text-center rounded-lg font-bold text-lg hover:bg-deep-orange transition-all mb-4 shadow-lg hover:shadow-xl"
              >
                Proceed to Checkout
              </Link>

              {/* Payment Methods */}
              <div className="text-center">
                <p className="text-xs text-charcoal/60 mb-3">We accept:</p>
                <div className="flex justify-center gap-3">
                  <div className="w-12 h-8 bg-charcoal/10 rounded flex items-center justify-center text-xs font-bold">
                    VISA
                  </div>
                  <div className="w-12 h-8 bg-charcoal/10 rounded flex items-center justify-center text-xs font-bold">
                    MC
                  </div>
                  <div className="w-12 h-8 bg-charcoal/10 rounded flex items-center justify-center text-xs font-bold">
                    AMEX
                  </div>
                  <div className="w-12 h-8 bg-charcoal/10 rounded flex items-center justify-center text-xs font-bold">
                    PP
                  </div>
                </div>
              </div>

              {/* Security Badge */}
              <div className="mt-6 pt-6 border-t border-warm-gray">
                <div className="flex items-center gap-2 text-charcoal/60 text-sm">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
