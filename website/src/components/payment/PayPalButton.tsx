'use client';

import { useRouter } from 'next/navigation';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { useState } from 'react';

interface PayPalButtonProps {
  amount: number;
  orderDetails: any;
  shippingAddress: any;
  billingAddress?: any;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function PayPalButton({
  amount,
  orderDetails,
  shippingAddress,
  billingAddress,
  onSuccess,
  onError,
}: PayPalButtonProps) {
  const router = useRouter();
  const [{ isPending }] = usePayPalScriptReducer();
  const [error, setError] = useState<string | null>(null);

  // Create order on PayPal
  const createOrder = async () => {
    try {
      const response = await fetch('/api/payment/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          currency: 'USD',
          orderDetails,
          shippingAddress,
          billingAddress,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create PayPal order');
      }

      const data = await response.json();
      return data.orderId;
    } catch (err: any) {
      console.error('Create order error:', err);
      setError(err.message);
      onError?.(err.message);
      throw err;
    }
  };

  // Capture payment after approval
  const onApprove = async (data: any) => {
    try {
      const response = await fetch('/api/payment/paypal/capture-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: data.orderID,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to capture payment');
      }

      const result = await response.json();

      if (result.success) {
        onSuccess?.();
        router.push(
          `/checkout/success?provider=paypal&orderNumber=${result.orderNumber}`
        );
      } else {
        throw new Error('Payment capture failed');
      }
    } catch (err: any) {
      console.error('Capture error:', err);
      setError(err.message);
      onError?.(err.message);
    }
  };

  const onPayPalError = (err: any) => {
    console.error('PayPal error:', err);
    const errorMessage = err.message || 'PayPal payment failed';
    setError(errorMessage);
    onError?.(errorMessage);
  };

  const onCancel = () => {
    console.log('PayPal payment cancelled by user');
    setError('Payment was cancelled');
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <svg
            className="animate-spin h-8 w-8 text-[#0070ba] mx-auto mb-3"
            viewBox="0 0 24 24"
          >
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
          <p className="text-charcoal/70 text-sm">Loading PayPal...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
          <p className="text-red-800 text-sm font-semibold mb-1">Payment Error</p>
          <p className="text-red-700 text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
          >
            Try again
          </button>
        </div>
      )}

      <PayPalButtons
        style={{
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal',
          height: 48,
        }}
        createOrder={createOrder}
        onApprove={onApprove}
        onError={onPayPalError}
        onCancel={onCancel}
        fundingSource="paypal"
      />

      <div className="mt-4 flex items-center justify-center gap-2 text-charcoal/60 text-xs">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
        <span>Secured by PayPal</span>
      </div>
    </div>
  );
}
