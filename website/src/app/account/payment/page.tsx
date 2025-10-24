'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface PaymentMethod {
  id: string;
  cardBrand: string | null;
  last4: string | null;
  expMonth: number | null;
  expYear: number | null;
  isDefault: boolean;
  createdAt: string;
}

export default function PaymentPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin?callbackUrl=/account/payment');
    } else if (status === 'authenticated') {
      fetchPaymentMethods();
    }
  }, [status, router]);

  const fetchPaymentMethods = async () => {
    try {
      const response = await fetch('/api/account/payment');
      const data = await response.json();

      if (response.ok) {
        setPaymentMethods(data.paymentMethods || []);
      } else {
        setError(data.error || 'Failed to load payment');
      }
    } catch (err) {
      setError('Failed to load payment');
    } finally {
      setLoading(false);
    }
  };

  const setDefaultPayment = async (methodId: string) => {
    try {
      const response = await fetch(`/api/account/payment/${methodId}/default`, {
        method: 'PUT',
      });

      if (response.ok) {
        fetchPaymentMethods();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to set default payment');
      }
    } catch (err) {
      setError('Failed to set default payment');
    }
  };

  const deletePayment = async (methodId: string) => {
    if (!confirm('Are you sure you want to remove this payment?')) {
      return;
    }

    try {
      const response = await fetch(`/api/account/payment/${methodId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchPaymentMethods();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to delete payment');
      }
    } catch (err) {
      setError('Failed to delete payment');
    }
  };

  const getCardIcon = (brand: string | null) => {
    return '💳';
  };

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-warm-gray flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-charcoal/60">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-gray">
      <div className="bg-gradient-to-b from-charcoal to-charcoal/90 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/account" className="inline-flex items-center text-white/80 hover:text-white mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Account
          </Link>
          <h1 className="font-secondary text-4xl md:text-5xl font-bold mb-4">Payment</h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Manage your payment for faster checkout
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {paymentMethods.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <svg className="w-16 h-16 text-charcoal/30 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <h3 className="text-xl font-bold text-charcoal mb-2">No Payment</h3>
            <p className="text-charcoal/70 mb-6">
              You haven't added any payment yet. Add payment during checkout.
            </p>
            <Link href="/products" className="inline-block px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="text-4xl mt-1">{getCardIcon(method.cardBrand)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-charcoal capitalize">
                            {method.cardBrand || 'Card'} ···· {method.last4}
                          </h3>
                          {method.isDefault && (
                            <span className="px-3 py-1 bg-vibrant-orange/10 text-vibrant-orange text-xs font-semibold rounded-full">
                              Default
                            </span>
                          )}
                        </div>
                        {method.expMonth && method.expYear && (
                          <p className="text-charcoal/60">
                            Expires {String(method.expMonth).padStart(2, '0')}/{method.expYear}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      {!method.isDefault && (
                        <button
                          onClick={() => setDefaultPayment(method.id)}
                          className="px-4 py-2 bg-charcoal/10 text-charcoal rounded-lg text-sm font-semibold hover:bg-charcoal/20 transition-colors"
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        onClick={() => deletePayment(method.id)}
                        className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-semibold hover:bg-red-100 transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
