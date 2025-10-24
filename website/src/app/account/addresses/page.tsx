'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Address {
  id: string;
  type: string;
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
}

export default function AddressesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin?callbackUrl=/account/addresses');
    } else if (status === 'authenticated') {
      fetchAddresses();
    }
  }, [status, router]);

  const fetchAddresses = async () => {
    try {
      const response = await fetch('/api/account/addresses');
      const data = await response.json();

      if (response.ok) {
        setAddresses(data.addresses || []);
      } else {
        setError(data.error || 'Failed to load addresses');
      }
    } catch (err) {
      setError('Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const setDefaultAddress = async (addressId: string) => {
    try {
      const response = await fetch(`/api/account/addresses/${addressId}/default`, {
        method: 'PUT',
      });

      if (response.ok) {
        fetchAddresses();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to set default address');
      }
    } catch (err) {
      setError('Failed to set default address');
    }
  };

  const deleteAddress = async (addressId: string) => {
    if (!confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      const response = await fetch(`/api/account/addresses/${addressId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchAddresses();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to delete address');
      }
    } catch (err) {
      setError('Failed to delete address');
    }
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
      {/* Header */}
      <div className="bg-white border-b border-warm-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-charcoal">My Addresses</h1>
              <p className="text-charcoal/70 mt-1">Manage your shipping and billing addresses</p>
            </div>
            <Link
              href="/account"
              className="text-vibrant-orange hover:text-deep-orange font-semibold"
            >
              ← Back to Account
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Add Address Button */}
        <div className="mb-8">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
          >
            + Add New Address
          </button>
        </div>

        {/* Add Address Form */}
        {showAddForm && (
          <div className="mb-8 bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-charcoal mb-4">Add New Address</h2>
            <AddressForm
              onSuccess={() => {
                setShowAddForm(false);
                fetchAddresses();
              }}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        )}

        {/* Addresses List */}
        {addresses.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <svg
              className="w-16 h-16 text-charcoal/30 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
            <h3 className="text-xl font-bold text-charcoal mb-2">No Addresses Yet</h3>
            <p className="text-charcoal/70 mb-6">Add your first address to make checkout faster</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
            >
              Add Address
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((address) => (
              <div
                key={address.id}
                className={`bg-white rounded-xl shadow-md p-6 ${
                  address.isDefault ? 'ring-2 ring-vibrant-orange' : ''
                }`}
              >
                {address.isDefault && (
                  <div className="mb-3">
                    <span className="inline-block px-3 py-1 bg-vibrant-orange text-white text-xs font-semibold rounded-full">
                      DEFAULT
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <p className="font-semibold text-charcoal">
                    {address.firstName} {address.lastName}
                  </p>
                  <p className="text-charcoal/70 text-sm mt-2">
                    {address.addressLine1}
                  </p>
                  {address.addressLine2 && (
                    <p className="text-charcoal/70 text-sm">{address.addressLine2}</p>
                  )}
                  <p className="text-charcoal/70 text-sm">
                    {address.city}, {address.state} {address.zip}
                  </p>
                  <p className="text-charcoal/70 text-sm">{address.country}</p>
                  {address.phone && (
                    <p className="text-charcoal/70 text-sm mt-2">{address.phone}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <span className="px-2 py-1 bg-charcoal/10 text-charcoal/70 rounded">
                    {address.type}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-charcoal/10 flex items-center gap-4">
                  {!address.isDefault && (
                    <button
                      onClick={() => setDefaultAddress(address.id)}
                      className="text-sm text-vibrant-orange hover:text-deep-orange font-semibold"
                    >
                      Set as Default
                    </button>
                  )}
                  <button
                    onClick={() => deleteAddress(address.id)}
                    className="text-sm text-red-600 hover:text-red-700 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AddressForm({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [formData, setFormData] = useState({
    type: 'BOTH',
    firstName: '',
    lastName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zip: '',
    country: 'US',
    phone: '',
    isDefault: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSuccess();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save address');
      }
    } catch (err) {
      setError('Failed to save address');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-charcoal mb-1">
            First Name *
          </label>
          <input
            type="text"
            required
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-1">
            Last Name *
          </label>
          <input
            type="text"
            required
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal mb-1">
          Address Line 1 *
        </label>
        <input
          type="text"
          required
          value={formData.addressLine1}
          onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
          className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal mb-1">
          Address Line 2
        </label>
        <input
          type="text"
          value={formData.addressLine2}
          onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })}
          className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold text-charcoal mb-1">
            City *
          </label>
          <input
            type="text"
            required
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-1">
            State *
          </label>
          <input
            type="text"
            required
            value={formData.state}
            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
            className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-charcoal mb-1">
            ZIP Code *
          </label>
          <input
            type="text"
            required
            value={formData.zip}
            onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
            className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal mb-1">
          Phone
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-charcoal mb-1">
          Address Type
        </label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          className="w-full px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
        >
          <option value="SHIPPING">Shipping Only</option>
          <option value="BILLING">Billing Only</option>
          <option value="BOTH">Shipping & Billing</option>
        </select>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isDefault"
          checked={formData.isDefault}
          onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
          className="w-4 h-4 text-vibrant-orange border-charcoal/20 rounded focus:ring-vibrant-orange"
        />
        <label htmlFor="isDefault" className="text-sm text-charcoal">
          Set as default address
        </label>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors disabled:opacity-50"
        >
          {submitting ? 'Saving...' : 'Save Address'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
