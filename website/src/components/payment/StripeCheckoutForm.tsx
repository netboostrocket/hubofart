'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useElements, useStripe, PaymentElement } from '@stripe/react-stripe-js';

interface StripeCheckoutFormProps {
  amount: number;
  orderDetails: any;
  shippingAddress: any;
  billingAddress?: any;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function StripeCheckoutForm({
  amount,
  orderDetails,
  shippingAddress,
  billingAddress,
  onSuccess,
  onError,
}: StripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      // Confirm the payment with Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/checkout/success`,
        },
        redirect: 'if_required',
      });

      if (error) {
        setErrorMessage(error.message || 'An error occurred');
        onError?.(error.message || 'An error occurred');
        setIsProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Payment successful!
        onSuccess?.();
        router.push('/checkout/success?payment_intent=' + paymentIntent.id);
      } else {
        setErrorMessage('Payment status: ' + paymentIntent?.status);
        setIsProcessing(false);
      }
    } catch (error: any) {
      setErrorMessage(error.message || 'An unexpected error occurred');
      onError?.(error.message || 'An unexpected error occurred');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Stripe Payment Element */}
      <div className="mb-6">
        <PaymentElement />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mb-4 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
          <p className="text-red-800 text-sm">{errorMessage}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!stripe || !elements || isProcessing}
        className={`w-full px-6 py-4 rounded-lg font-bold text-lg transition-all ${
          !stripe || !elements || isProcessing
            ? 'bg-charcoal/20 text-charcoal/50 cursor-not-allowed'
            : 'bg-vibrant-orange text-white hover:bg-deep-orange'
        }`}
      >
        {isProcessing ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Processing Payment...
          </span>
        ) : (
          `Pay $${amount.toFixed(2)}`
        )}
      </button>

      {/* Security Notice */}
      <div className="mt-4 flex items-center justify-center gap-2 text-charcoal/60 text-xs">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <span>Secured by Stripe</span>
      </div>
    </form>
  );
}
