'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface ApiSettings {
  // Payment
  stripePublishableKey: string;
  stripeSecretKey: string;
  stripeWebhookSecret: string;
  paypalClientId: string;
  paypalClientSecret: string;
  paypalWebhookId: string;
  paypalMode: 'sandbox' | 'live';
  
  // AI & Content
  openaiApiKey: string;
  
  // Storage
  awsAccessKeyId: string;
  awsSecretAccessKey: string;
  awsRegion: string;
  awsS3Bucket: string;
  
  // Shipping
  easypostApiKey: string;
  
  // Tax
  taxjarApiKey: string;
  
  // Print on Demand
  printifyApiKey: string;
  printfulApiKey: string;
}

export default function ApiSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [settings, setSettings] = useState<ApiSettings>({
    stripePublishableKey: '',
    stripeSecretKey: '',
    stripeWebhookSecret: '',
    paypalClientId: '',
    paypalClientSecret: '',
    paypalWebhookId: '',
    paypalMode: 'sandbox',
    openaiApiKey: '',
    awsAccessKeyId: '',
    awsSecretAccessKey: '',
    awsRegion: 'us-east-1',
    awsS3Bucket: '',
    easypostApiKey: '',
    taxjarApiKey: '',
    printifyApiKey: '',
    printfulApiKey: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin');
    } else if (status === 'authenticated') {
      if (session?.user?.role !== 'ADMIN' && session?.user?.role !== 'SUPER_ADMIN') {
        router.push('/');
      } else {
        fetchSettings();
      }
    }
  }, [status, session, router]);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings/api');
      const data = await response.json();

      if (response.ok && data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/admin/settings/api', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('API settings saved successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to save settings');
      }
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleSecret = (field: string) => {
    setShowSecrets(prev => ({ ...prev, [field]: !prev[field] }));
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
          <Link href="/admin" className="inline-flex items-center text-white/80 hover:text-white mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Admin
          </Link>
          <h1 className="font-secondary text-4xl md:text-5xl font-bold mb-4">API Settings</h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Configure all third-party integrations and API credentials
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              {success}
            </div>
          )}

          {/* Payment - Stripe */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-2xl">💳</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">Stripe</h2>
                <p className="text-charcoal/60 text-sm">Credit card payment processing</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Publishable Key</label>
                <input
                  type="text"
                  value={settings.stripePublishableKey}
                  onChange={(e) => setSettings({ ...settings, stripePublishableKey: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                  placeholder="pk_test_..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Secret Key</label>
                <div className="relative">
                  <input
                    type={showSecrets.stripeSecret ? 'text' : 'password'}
                    value={settings.stripeSecretKey}
                    onChange={(e) => setSettings({ ...settings, stripeSecretKey: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                    placeholder="sk_test_..."
                  />
                  <button type="button" onClick={() => toggleSecret('stripeSecret')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                    {showSecrets.stripeSecret ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-charcoal mb-2">Webhook Secret</label>
                <div className="relative">
                  <input
                    type={showSecrets.stripeWebhook ? 'text' : 'password'}
                    value={settings.stripeWebhookSecret}
                    onChange={(e) => setSettings({ ...settings, stripeWebhookSecret: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                    placeholder="whsec_..."
                  />
                  <button type="button" onClick={() => toggleSecret('stripeWebhook')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                    {showSecrets.stripeWebhook ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Payment - PayPal */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">💰</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">PayPal</h2>
                <p className="text-charcoal/60 text-sm">PayPal payment integration</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Mode</label>
                <select
                  value={settings.paypalMode}
                  onChange={(e) => setSettings({ ...settings, paypalMode: e.target.value as 'sandbox' | 'live' })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="live">Live</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Client ID</label>
                <input
                  type="text"
                  value={settings.paypalClientId}
                  onChange={(e) => setSettings({ ...settings, paypalClientId: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                  placeholder="AXxxx..."
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Client Secret</label>
                <div className="relative">
                  <input
                    type={showSecrets.paypalSecret ? 'text' : 'password'}
                    value={settings.paypalClientSecret}
                    onChange={(e) => setSettings({ ...settings, paypalClientSecret: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                    placeholder="EXxxx..."
                  />
                  <button type="button" onClick={() => toggleSecret('paypalSecret')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                    {showSecrets.paypalSecret ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Webhook ID</label>
                <input
                  type="text"
                  value={settings.paypalWebhookId}
                  onChange={(e) => setSettings({ ...settings, paypalWebhookId: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                  placeholder="Webhook ID"
                />
              </div>
            </div>
          </div>

          {/* AI & Content - OpenAI */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">🤖</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">OpenAI</h2>
                <p className="text-charcoal/60 text-sm">AI artwork generation and analysis</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-2">API Key</label>
              <div className="relative">
                <input
                  type={showSecrets.openaiKey ? 'text' : 'password'}
                  value={settings.openaiApiKey}
                  onChange={(e) => setSettings({ ...settings, openaiApiKey: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                  placeholder="sk-..."
                />
                <button type="button" onClick={() => toggleSecret('openaiKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                  {showSecrets.openaiKey ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>

          {/* Storage - AWS S3 */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-2xl">☁️</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">AWS S3</h2>
                <p className="text-charcoal/60 text-sm">Cloud storage for images</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Access Key ID</label>
                <input
                  type="text"
                  value={settings.awsAccessKeyId}
                  onChange={(e) => setSettings({ ...settings, awsAccessKeyId: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                  placeholder="AKIAIOSFODNN7EXAMPLE"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Secret Access Key</label>
                <div className="relative">
                  <input
                    type={showSecrets.awsSecret ? 'text' : 'password'}
                    value={settings.awsSecretAccessKey}
                    onChange={(e) => setSettings({ ...settings, awsSecretAccessKey: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                    placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
                  />
                  <button type="button" onClick={() => toggleSecret('awsSecret')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                    {showSecrets.awsSecret ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Region</label>
                <input
                  type="text"
                  value={settings.awsRegion}
                  onChange={(e) => setSettings({ ...settings, awsRegion: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                  placeholder="us-east-1"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">S3 Bucket</label>
                <input
                  type="text"
                  value={settings.awsS3Bucket}
                  onChange={(e) => setSettings({ ...settings, awsS3Bucket: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                  placeholder="my-bucket-name"
                />
              </div>
            </div>
          </div>

          {/* Shipping - EasyPost */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-2xl">📦</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">EasyPost</h2>
                <p className="text-charcoal/60 text-sm">Shipping rate calculation</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-2">API Key</label>
              <div className="relative">
                <input
                  type={showSecrets.easypostKey ? 'text' : 'password'}
                  value={settings.easypostApiKey}
                  onChange={(e) => setSettings({ ...settings, easypostApiKey: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                  placeholder="EZAK..."
                />
                <button type="button" onClick={() => toggleSecret('easypostKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                  {showSecrets.easypostKey ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>

          {/* Tax - TaxJar */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center text-2xl">💵</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">TaxJar</h2>
                <p className="text-charcoal/60 text-sm">Sales tax calculation</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-2">API Key</label>
              <div className="relative">
                <input
                  type={showSecrets.taxjarKey ? 'text' : 'password'}
                  value={settings.taxjarApiKey}
                  onChange={(e) => setSettings({ ...settings, taxjarApiKey: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                  placeholder="..."
                />
                <button type="button" onClick={() => toggleSecret('taxjarKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                  {showSecrets.taxjarKey ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>
          </div>

          {/* Print on Demand */}
          <div className="bg-white rounded-xl shadow-md p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center text-2xl">🖨️</div>
              <div>
                <h2 className="text-2xl font-bold text-charcoal">Print on Demand</h2>
                <p className="text-charcoal/60 text-sm">Printify and Printful integration</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Printify API Key</label>
                <div className="relative">
                  <input
                    type={showSecrets.printifyKey ? 'text' : 'password'}
                    value={settings.printifyApiKey}
                    onChange={(e) => setSettings({ ...settings, printifyApiKey: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                    placeholder="Printify API Key"
                  />
                  <button type="button" onClick={() => toggleSecret('printifyKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                    {showSecrets.printifyKey ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">Printful API Key</label>
                <div className="relative">
                  <input
                    type={showSecrets.printfulKey ? 'text' : 'password'}
                    value={settings.printfulApiKey}
                    onChange={(e) => setSettings({ ...settings, printfulApiKey: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange pr-12"
                    placeholder="Printful API Key"
                  />
                  <button type="button" onClick={() => toggleSecret('printfulKey')} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/50">
                    {showSecrets.printfulKey ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full px-8 py-4 bg-vibrant-orange text-white rounded-lg font-semibold text-lg hover:bg-deep-orange transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save All API Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}
