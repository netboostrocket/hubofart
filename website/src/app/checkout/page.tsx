'use client';

import { useCart } from '@/lib/CartContext';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';

// Dynamically import payment components to avoid SSR issues
const StripePaymentWrapper = dynamic(
  () => import('@/components/payment/StripePaymentWrapper'),
  { ssr: false }
);

const PayPalWrapper = dynamic(
  () => import('@/components/payment/PayPalWrapper'),
  { ssr: false }
);

interface ShippingInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  address2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface PaymentMethod {
  type: 'card' | 'paypal';
  cardNumber?: string;
  cardName?: string;
  expiryDate?: string;
  cvv?: string;
}

export default function CheckoutPage() {
  const { items, subtotal, totalItems, clearCart } = useCart();
  const router = useRouter();
  const [step, setStep] = useState<'shipping' | 'payment' | 'review'>('shipping');
  const [isProcessing, setIsProcessing] = useState(false);

  const shipping = subtotal > 100 ? 0 : 15;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    address2: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>({
    type: 'card',
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  const [saveInfo, setSaveInfo] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  // Redirect if cart is empty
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
            Add some items to your cart before checking out.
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

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    if (!agreeToTerms) {
      alert('Please agree to the terms and conditions');
      return;
    }

    setIsProcessing(true);

    // Simulate order processing
    setTimeout(() => {
      // In production, this would call your payment API
      clearCart();
      router.push('/checkout/success');
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-warm-gray py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-secondary text-4xl font-bold text-charcoal mb-2">
            Checkout
          </h1>
          <p className="text-charcoal/70">
            Complete your purchase in a few simple steps
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step === 'shipping' ? 'bg-vibrant-orange text-white' : 'bg-white text-charcoal border-2 border-charcoal/20'
              }`}>
                1
              </div>
              <span className={`ml-2 font-semibold hidden sm:inline ${
                step === 'shipping' ? 'text-vibrant-orange' : 'text-charcoal/60'
              }`}>
                Shipping
              </span>
            </div>
            <div className="w-16 h-1 bg-charcoal/20"></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step === 'payment' ? 'bg-vibrant-orange text-white' : 'bg-white text-charcoal border-2 border-charcoal/20'
              }`}>
                2
              </div>
              <span className={`ml-2 font-semibold hidden sm:inline ${
                step === 'payment' ? 'text-vibrant-orange' : 'text-charcoal/60'
              }`}>
                Payment
              </span>
            </div>
            <div className="w-16 h-1 bg-charcoal/20"></div>
            <div className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step === 'review' ? 'bg-vibrant-orange text-white' : 'bg-white text-charcoal border-2 border-charcoal/20'
              }`}>
                3
              </div>
              <span className={`ml-2 font-semibold hidden sm:inline ${
                step === 'review' ? 'text-vibrant-orange' : 'text-charcoal/60'
              }`}>
                Review
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              {/* Shipping Information Step */}
              {step === 'shipping' && (
                <form onSubmit={handleShippingSubmit}>
                  <h2 className="font-secondary text-2xl font-bold text-charcoal mb-6">
                    Shipping Information
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        First Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingInfo.firstName}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, firstName: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingInfo.lastName}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, lastName: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={shippingInfo.email}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={shippingInfo.phone}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-charcoal mb-2">
                      Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingInfo.address}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      placeholder="Street address"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-semibold text-charcoal mb-2">
                      Apartment, suite, etc. (optional)
                    </label>
                    <input
                      type="text"
                      value={shippingInfo.address2}
                      onChange={(e) => setShippingInfo({ ...shippingInfo, address2: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingInfo.city}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        State *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingInfo.state}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-charcoal mb-2">
                        ZIP Code *
                      </label>
                      <input
                        type="text"
                        required
                        value={shippingInfo.zipCode}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, zipCode: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
                      />
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={saveInfo}
                        onChange={(e) => setSaveInfo(e.target.checked)}
                        className="w-5 h-5 text-vibrant-orange border-2 border-charcoal/20 rounded focus:ring-vibrant-orange"
                      />
                      <span className="text-sm text-charcoal">
                        Save this information for next time
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full px-6 py-4 bg-vibrant-orange text-white rounded-lg font-bold text-lg hover:bg-deep-orange transition-all"
                  >
                    Continue to Payment
                  </button>
                </form>
              )}

              {/* Payment Step */}
              {step === 'payment' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-secondary text-2xl font-bold text-charcoal">
                      Payment Method
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                    >
                      ← Edit Shipping
                    </button>
                  </div>

                  {/* Payment Type Selection */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod({ ...paymentMethod, type: 'card' })}
                      className={`p-4 border-2 rounded-lg font-semibold transition-all ${
                        paymentMethod.type === 'card'
                          ? 'border-vibrant-orange bg-vibrant-orange/5'
                          : 'border-charcoal/20 hover:border-vibrant-orange/50'
                      }`}
                    >
                      Credit Card
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod({ ...paymentMethod, type: 'paypal' })}
                      className={`p-4 border-2 rounded-lg font-semibold transition-all ${
                        paymentMethod.type === 'paypal'
                          ? 'border-vibrant-orange bg-vibrant-orange/5'
                          : 'border-charcoal/20 hover:border-vibrant-orange/50'
                      }`}
                    >
                      PayPal
                    </button>
                  </div>

                  {paymentMethod.type === 'card' && (
                    <div className="mb-6">
                      <StripePaymentWrapper
                        amount={total}
                        orderDetails={{
                          itemCount: totalItems,
                          subtotal,
                          shippingCost: shipping,
                          tax,
                          total,
                        }}
                        shippingAddress={shippingInfo}
                        billingAddress={shippingInfo}
                        onSuccess={() => {
                          clearCart();
                          // Router will handle redirect from form
                        }}
                        onError={(error) => {
                          console.error('Payment error:', error);
                        }}
                      />
                    </div>
                  )}

                  {paymentMethod.type === 'paypal' && (
                    <div className="mb-6">
                      <PayPalWrapper
                        amount={total}
                        orderDetails={{
                          itemCount: totalItems,
                          subtotal,
                          shippingCost: shipping,
                          tax,
                          total,
                        }}
                        shippingAddress={shippingInfo}
                        billingAddress={shippingInfo}
                        onSuccess={() => {
                          clearCart();
                          // Router will handle redirect from PayPal component
                        }}
                        onError={(error) => {
                          console.error('PayPal payment error:', error);
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setStep('shipping')}
                        className="mt-4 text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                      >
                        ← Back to Shipping
                      </button>
                    </div>
                  )}

                  {paymentMethod.type === 'card' && (
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="mt-4 text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                    >
                      ← Back to Shipping
                    </button>
                  )}
                </div>
              )}

              {/* Review Step */}
              {step === 'review' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-secondary text-2xl font-bold text-charcoal">
                      Review Your Order
                    </h2>
                    <button
                      type="button"
                      onClick={() => setStep('payment')}
                      className="text-vibrant-orange hover:text-deep-orange font-semibold text-sm"
                    >
                      ← Edit Payment
                    </button>
                  </div>

                  {/* Shipping Details */}
                  <div className="bg-warm-gray rounded-lg p-4 mb-6">
                    <h3 className="font-bold text-charcoal mb-3">Shipping Address</h3>
                    <p className="text-charcoal/80 text-sm">
                      {shippingInfo.firstName} {shippingInfo.lastName}<br />
                      {shippingInfo.address}<br />
                      {shippingInfo.address2 && <>{shippingInfo.address2}<br /></>}
                      {shippingInfo.city}, {shippingInfo.state} {shippingInfo.zipCode}<br />
                      {shippingInfo.email}<br />
                      {shippingInfo.phone}
                    </p>
                  </div>

                  {/* Payment Details */}
                  <div className="bg-warm-gray rounded-lg p-4 mb-6">
                    <h3 className="font-bold text-charcoal mb-3">Payment Method</h3>
                    <p className="text-charcoal/80 text-sm">
                      {paymentMethod.type === 'card' ? (
                        <>Credit Card ending in {paymentMethod.cardNumber?.slice(-4)}</>
                      ) : (
                        'PayPal'
                      )}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div className="mb-6">
                    <h3 className="font-bold text-charcoal mb-3">Order Items</h3>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-4 bg-warm-gray rounded-lg p-3">
                          <div className="relative w-20 h-20 flex-shrink-0 rounded overflow-hidden">
                            <Image
                              src={item.product.images[0].url}
                              alt={item.product.title}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-charcoal text-sm">{item.product.title}</h4>
                            <p className="text-xs text-charcoal/70">
                              {item.size.name} • {item.frame?.name || 'No Frame'}
                            </p>
                            <p className="text-xs text-charcoal/70">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-charcoal">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Terms Agreement */}
                  <div className="mb-6">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeToTerms}
                        onChange={(e) => setAgreeToTerms(e.target.checked)}
                        className="w-5 h-5 mt-0.5 text-vibrant-orange border-2 border-charcoal/20 rounded focus:ring-vibrant-orange"
                      />
                      <span className="text-sm text-charcoal">
                        I agree to the{' '}
                        <Link href="/terms" className="text-vibrant-orange hover:underline">
                          Terms and Conditions
                        </Link>{' '}
                        and{' '}
                        <Link href="/privacy" className="text-vibrant-orange hover:underline">
                          Privacy Policy
                        </Link>
                      </span>
                    </label>
                  </div>

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setStep('payment')}
                      className="flex-1 px-6 py-4 border-2 border-charcoal/20 text-charcoal rounded-lg font-bold text-lg hover:border-vibrant-orange hover:text-vibrant-orange transition-all"
                    >
                      Back
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={!agreeToTerms || isProcessing}
                      className={`flex-1 px-6 py-4 rounded-lg font-bold text-lg transition-all ${
                        agreeToTerms && !isProcessing
                          ? 'bg-vibrant-orange text-white hover:bg-deep-orange'
                          : 'bg-charcoal/20 text-charcoal/50 cursor-not-allowed'
                      }`}
                    >
                      {isProcessing ? 'Processing...' : 'Place Order'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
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

              {/* Security Badge */}
              <div className="pt-6 border-t border-warm-gray">
                <div className="flex items-center gap-2 text-charcoal/60 text-sm mb-3">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Secure Checkout</span>
                </div>
                <p className="text-xs text-charcoal/60">
                  Your payment information is encrypted and secure
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
