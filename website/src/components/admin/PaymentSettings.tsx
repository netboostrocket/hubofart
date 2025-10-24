'use client';

import { useState, useEffect } from 'react';

interface PaymentFeatures {
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  stripeSaveCards: boolean;
  paypalSmartButtons: boolean;
}

export default function PaymentSettings() {
  const [features, setFeatures] = useState<PaymentFeatures>({
    stripeEnabled: true,
    paypalEnabled: true,
    stripeSaveCards: true,
    paypalSmartButtons: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/payment-features');
      const data = await response.json();
      if (response.ok && data.features) {
        setFeatures(data.features);
      }
    } catch (err) {
      console.error('Error fetching payment features:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (feature: keyof PaymentFeatures) => {
    const newFeatures = { ...features, [feature]: !features[feature] };
    setFeatures(newFeatures);
    setSaving(true);

    try {
      const response = await fetch('/api/admin/payment-features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFeatures),
      });

      if (response.ok) {
        setSuccess('Settings saved');
        setTimeout(() => setSuccess(''), 2000);
      }
    } catch (err) {
      console.error('Error saving:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="inline-block w-6 h-6 border-4 border-vibrant-orange border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {success && (
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Stripe Settings */}
        <div className="border-2 border-charcoal/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
              <span className="text-xl">💳</span>
            </div>
            <h3 className="text-lg font-bold text-charcoal">Stripe</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-charcoal">Enable Stripe</p>
                <p className="text-sm text-charcoal/60">Accept credit card payments</p>
              </div>
              <button
                onClick={() => handleToggle('stripeEnabled')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  features.stripeEnabled ? 'bg-vibrant-orange' : 'bg-charcoal/20'
                }`}
                disabled={saving}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    features.stripeEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-charcoal">Save Cards</p>
                <p className="text-sm text-charcoal/60">Let customers save payment methods</p>
              </div>
              <button
                onClick={() => handleToggle('stripeSaveCards')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  features.stripeSaveCards ? 'bg-vibrant-orange' : 'bg-charcoal/20'
                }`}
                disabled={saving || !features.stripeEnabled}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    features.stripeSaveCards ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* PayPal Settings */}
        <div className="border-2 border-charcoal/10 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-xl">💰</span>
            </div>
            <h3 className="text-lg font-bold text-charcoal">PayPal</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-charcoal">Enable PayPal</p>
                <p className="text-sm text-charcoal/60">Accept PayPal payments</p>
              </div>
              <button
                onClick={() => handleToggle('paypalEnabled')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  features.paypalEnabled ? 'bg-vibrant-orange' : 'bg-charcoal/20'
                }`}
                disabled={saving}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    features.paypalEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-charcoal">Smart Buttons</p>
                <p className="text-sm text-charcoal/60">Show credit card options in PayPal</p>
              </div>
              <button
                onClick={() => handleToggle('paypalSmartButtons')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  features.paypalSmartButtons ? 'bg-vibrant-orange' : 'bg-charcoal/20'
                }`}
                disabled={saving || !features.paypalEnabled}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    features.paypalSmartButtons ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Make sure to configure your API keys in{' '}
          <a href="/admin/api-settings" className="underline hover:text-blue-600">
            API Settings
          </a>{' '}
          before enabling payment methods.
        </p>
      </div>
    </div>
  );
}
