'use client';

import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import PayPalButton from './PayPalButton';

interface PayPalWrapperProps {
  amount: number;
  orderDetails: any;
  shippingAddress: any;
  billingAddress?: any;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function PayPalWrapper({
  amount,
  orderDetails,
  shippingAddress,
  billingAddress,
  onSuccess,
  onError,
}: PayPalWrapperProps) {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

  if (!clientId) {
    return (
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 text-center">
        <svg
          className="w-12 h-12 text-red-500 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h3 className="font-bold text-red-900 mb-2">PayPal Not Configured</h3>
        <p className="text-red-800 text-sm">
          PayPal Client ID is missing. Please configure PayPal in environment variables.
        </p>
      </div>
    );
  }

  const initialOptions = {
    clientId,
    currency: 'USD',
    intent: 'capture',
    components: 'buttons',
  };

  return (
    <PayPalScriptProvider options={initialOptions}>
      <PayPalButton
        amount={amount}
        orderDetails={orderDetails}
        shippingAddress={shippingAddress}
        billingAddress={billingAddress}
        onSuccess={onSuccess}
        onError={onError}
      />
    </PayPalScriptProvider>
  );
}
