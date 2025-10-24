'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface ConnectionStatus {
  printify: { connected: boolean; message: string; loading: boolean };
  printful: { connected: boolean; message: string; loading: boolean };
}

export default function IntegrationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    printify: { connected: false, message: '', loading: false },
    printful: { connected: false, message: '', loading: false },
  });
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  // Protect admin routes
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=/admin/integrations');
    } else if (session?.user?.role !== 'ADMIN' && session?.user?.role !== 'SUPER_ADMIN') {
      router.push('/');
    }
  }, [status, session, router]);

  const testConnection = async (service: 'printify' | 'printful') => {
    setConnectionStatus(prev => ({
      ...prev,
      [service]: { ...prev[service], loading: true },
    }));

    try {
      const response = await fetch(`/api/admin/integrations/test/${service}`);
      const data = await response.json();

      setConnectionStatus(prev => ({
        ...prev,
        [service]: {
          connected: data.success,
          message: data.message,
          loading: false,
        },
      }));
    } catch (error: any) {
      setConnectionStatus(prev => ({
        ...prev,
        [service]: {
          connected: false,
          message: error.message || 'Connection failed',
          loading: false,
        },
      }));
    }
  };

  const syncCanvasSizes = async () => {
    setSyncing(true);
    setSyncMessage('');

    try {
      const response = await fetch('/api/admin/integrations/sync/sizes', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        setSyncMessage(`Success! Synced ${data.printifyCount} sizes from Printify and ${data.printfulCount} sizes from Printful.`);
      } else {
        setSyncMessage(`Error: ${data.message}`);
      }
    } catch (error: any) {
      setSyncMessage(`Error: ${error.message}`);
    } finally {
      setSyncing(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-warm-gray flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-vibrant-orange mx-auto mb-4"></div>
          <p className="text-charcoal">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session || (session.user?.role !== 'ADMIN' && session.user?.role !== 'SUPER_ADMIN')) {
    return null;
  }

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Header */}
      <div className="bg-white border-b border-warm-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-secondary text-3xl font-bold text-charcoal">
                API Integrations
              </h1>
              <p className="text-charcoal/70 mt-1">
                Manage print-on-demand service connections
              </p>
            </div>
            <button
              onClick={() => router.push('/admin')}
              className="px-4 py-2 border-2 border-charcoal text-charcoal rounded-lg font-semibold hover:bg-charcoal hover:text-white transition-all"
            >
              Back to Admin
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Printify Integration */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-charcoal mb-2">Printify</h2>
              <p className="text-charcoal/70">
                Connect to Printify for print-on-demand fulfillment
              </p>
            </div>
            <button
              onClick={() => testConnection('printify')}
              disabled={connectionStatus.printify.loading}
              className="px-4 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all disabled:opacity-50"
            >
              {connectionStatus.printify.loading ? 'Testing...' : 'Test Connection'}
            </button>
          </div>

          {connectionStatus.printify.message && (
            <div
              className={`p-4 rounded-lg mb-4 ${
                connectionStatus.printify.connected
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {connectionStatus.printify.connected ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
                <span>{connectionStatus.printify.message}</span>
              </div>
            </div>
          )}

          <div className="bg-warm-gray p-4 rounded-lg">
            <h3 className="font-semibold text-charcoal mb-2">Configuration</h3>
            <div className="space-y-2 text-sm text-charcoal/70">
              <p>
                <strong>API Token:</strong>{' '}
                {process.env.NEXT_PUBLIC_PRINTIFY_CONFIGURED === 'true'
                  ? '••••••••••••'
                  : 'Not configured'}
              </p>
              <p className="text-xs mt-2">
                To configure: Add PRINTIFY_API_TOKEN and PRINTIFY_SHOP_ID to your .env file
              </p>
            </div>
          </div>
        </div>

        {/* Printful Integration */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-charcoal mb-2">Printful</h2>
              <p className="text-charcoal/70">
                Connect to Printful for print-on-demand fulfillment
              </p>
            </div>
            <button
              onClick={() => testConnection('printful')}
              disabled={connectionStatus.printful.loading}
              className="px-4 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all disabled:opacity-50"
            >
              {connectionStatus.printful.loading ? 'Testing...' : 'Test Connection'}
            </button>
          </div>

          {connectionStatus.printful.message && (
            <div
              className={`p-4 rounded-lg mb-4 ${
                connectionStatus.printful.connected
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {connectionStatus.printful.connected ? (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
                <span>{connectionStatus.printful.message}</span>
              </div>
            </div>
          )}

          <div className="bg-warm-gray p-4 rounded-lg">
            <h3 className="font-semibold text-charcoal mb-2">Configuration</h3>
            <div className="space-y-2 text-sm text-charcoal/70">
              <p>
                <strong>API Token:</strong>{' '}
                {process.env.NEXT_PUBLIC_PRINTFUL_CONFIGURED === 'true'
                  ? '••••••••••••'
                  : 'Not configured'}
              </p>
              <p className="text-xs mt-2">
                To configure: Add PRINTFUL_API_TOKEN to your .env file
              </p>
            </div>
          </div>
        </div>

        {/* Sync Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-charcoal mb-4">Sync Actions</h2>
          <p className="text-charcoal/70 mb-6">
            Synchronize product data from connected services
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-warm-gray rounded-lg">
              <div>
                <h3 className="font-semibold text-charcoal">Canvas & Poster Sizes</h3>
                <p className="text-sm text-charcoal/70">
                  Import available sizes from Printify and Printful
                </p>
              </div>
              <button
                onClick={syncCanvasSizes}
                disabled={syncing}
                className="px-6 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all disabled:opacity-50"
              >
                {syncing ? 'Syncing...' : 'Sync Sizes'}
              </button>
            </div>
          </div>

          {syncMessage && (
            <div
              className={`mt-4 p-4 rounded-lg ${
                syncMessage.startsWith('Success')
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {syncMessage}
            </div>
          )}
        </div>

        {/* Documentation */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h3 className="font-bold text-charcoal mb-2 flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Documentation
          </h3>
          <ul className="space-y-2 text-sm text-charcoal/80">
            <li>
              • <strong>Printify:</strong>{' '}
              <a
                href="https://developers.printify.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                https://developers.printify.com
              </a>
            </li>
            <li>
              • <strong>Printful:</strong>{' '}
              <a
                href="https://developers.printful.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                https://developers.printful.com
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
