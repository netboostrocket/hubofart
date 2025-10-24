'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface PricingRule {
  id: string;
  name: string;
  type: 'global' | 'collection' | 'size' | 'individual';
  value: number;
  unit: 'fixed' | 'percentage' | 'markup';
  active: boolean;
}

export default function PricingManagementPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [globalMarkup, setGlobalMarkup] = useState(2.5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const suggestedPricing = {
    small: { base: 29.99, markup: 2.5 },
    medium: { base: 49.99, markup: 2.5 },
    large: { base: 89.99, markup: 2.5 },
    xlarge: { base: 129.99, markup: 2.5 },
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    } else if (session) {
      loadPricingRules();
    }
  }, [status, session, router]);

  const loadPricingRules = async () => {
    try {
      const response = await fetch('/api/admin/pricing');
      if (response.ok) {
        const data = await response.json();
        setPricingRules(data.rules || []);
        setGlobalMarkup(data.globalMarkup || 2.5);
      }
    } catch (error) {
      console.error('Error loading pricing rules:', error);
    }
  };

  const updateGlobalPricing = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/admin/pricing/global', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markup: globalMarkup }),
      });

      if (response.ok) {
        setMessage('✅ Global pricing updated successfully!');
        await loadPricingRules();
      } else {
        setMessage('❌ Failed to update pricing');
      }
    } catch (error) {
      setMessage('❌ Error updating pricing');
    } finally {
      setLoading(false);
    }
  };

  const applyBulkPricing = async (type: string) => {
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch('/api/admin/pricing/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          type,
          pricing: type === 'suggested' ? suggestedPricing : { markup: globalMarkup }
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessage(`✅ Updated pricing for ${data.count} products!`);
        await loadPricingRules();
      } else {
        setMessage('❌ Failed to apply bulk pricing');
      }
    } catch (error) {
      setMessage('❌ Error applying bulk pricing');
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-charcoal mb-6">Pricing Management</h1>

      {message && (
        <div className={`p-4 rounded-lg mb-6 ${
          message.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {message}
        </div>
      )}

      {/* Global Pricing */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Global Pricing Settings</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Global Markup Multiplier
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={globalMarkup}
                onChange={(e) => setGlobalMarkup(parseFloat(e.target.value))}
                step="0.1"
                min="1"
                max="10"
                className="w-32 px-3 py-2 border rounded-lg"
              />
              <span className="text-gray-600">x (base cost)</span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Example: Base cost $20 × {globalMarkup} = ${(20 * globalMarkup).toFixed(2)}
            </p>
          </div>

          <div className="flex items-end">
            <button
              onClick={updateGlobalPricing}
              disabled={loading}
              className="px-6 py-2 bg-vibrant-orange text-white rounded-lg hover:bg-deep-orange disabled:opacity-50"
            >
              Apply Global Markup
            </button>
          </div>
        </div>
      </div>

      {/* Suggested Pricing */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">AI Suggested Pricing</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          {Object.entries(suggestedPricing).map(([size, pricing]) => (
            <div key={size} className="border rounded-lg p-3">
              <h3 className="font-medium capitalize">{size}</h3>
              <p className="text-2xl font-bold text-vibrant-orange">
                ${(pricing.base * pricing.markup).toFixed(2)}
              </p>
              <p className="text-sm text-gray-600">
                Base: ${pricing.base.toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <button
          onClick={() => applyBulkPricing('suggested')}
          disabled={loading}
          className="px-6 py-2 bg-vibrant-orange text-white rounded-lg hover:bg-deep-orange disabled:opacity-50"
        >
          Apply Suggested Pricing to All Products
        </button>
      </div>

      {/* Pricing Rules */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Active Pricing Rules</h2>
        
        {pricingRules.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No pricing rules configured yet</p>
        ) : (
          <div className="space-y-2">
            {pricingRules.map(rule => (
              <div key={rule.id} className="border rounded-lg p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-medium">{rule.name}</h3>
                  <p className="text-sm text-gray-600">
                    Type: {rule.type} | Value: {rule.value}{rule.unit === 'percentage' ? '%' : rule.unit === 'markup' ? 'x' : '$'}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded text-sm font-medium ${
                  rule.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {rule.active ? 'Active' : 'Inactive'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
