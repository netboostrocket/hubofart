'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Registry {
  id: string;
  title: string;
  eventType: string;
  eventDate: string | null;
  uniqueSlug: string;
  privacyLevel: string;
  createdAt: string;
  _count: {
    items: number;
  };
}

export default function MyRegistriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [registries, setRegistries] = useState<Registry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin?callbackUrl=/account/registries');
    } else if (status === 'authenticated') {
      fetchRegistries();
    }
  }, [status, router]);

  const fetchRegistries = async () => {
    try {
      const response = await fetch('/api/account/registries');
      const data = await response.json();

      if (response.ok) {
        setRegistries(data.registries || []);
      } else {
        setError(data.error || 'Failed to load registries');
      }
    } catch (err) {
      setError('Failed to load registries');
    } finally {
      setLoading(false);
    }
  };

  const deleteRegistry = async (registryId: string) => {
    if (!confirm('Are you sure you want to delete this registry? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/account/registries/${registryId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchRegistries();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to delete registry');
      }
    } catch (err) {
      setError('Failed to delete registry');
    }
  };

  const copyRegistryLink = (slug: string) => {
    const link = `${window.location.origin}/registry/${slug}`;
    navigator.clipboard.writeText(link);
    alert('Registry link copied to clipboard!');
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
      <div className="bg-gradient-to-b from-charcoal to-charcoal/90 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/account"
            className="inline-flex items-center text-white/80 hover:text-white mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Account
          </Link>
          <h1 className="font-secondary text-4xl md:text-5xl font-bold mb-4">
            My Registries
          </h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Manage your gift registries and share them with friends and family
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Create New Registry Button */}
        <div className="mb-8">
          <Link
            href="/registry/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Registry
          </Link>
        </div>

        {/* Registries List */}
        {registries.length === 0 ? (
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
                d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
              />
            </svg>
            <h3 className="text-xl font-bold text-charcoal mb-2">
              No Registries Yet
            </h3>
            <p className="text-charcoal/70 mb-6">
              Create your first gift registry to share with friends and family
            </p>
            <Link
              href="/registry/create"
              className="inline-block px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
            >
              Create Your First Registry
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {registries.map((registry) => (
              <div
                key={registry.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-charcoal mb-2">
                        {registry.title}
                      </h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 bg-vibrant-orange/10 text-vibrant-orange text-sm font-semibold rounded-full">
                          {registry.eventType}
                        </span>
                        <span className="px-3 py-1 bg-charcoal/10 text-charcoal text-sm font-semibold rounded-full">
                          {registry.privacyLevel}
                        </span>
                      </div>
                    </div>
                  </div>

                  {registry.eventDate && (
                    <div className="flex items-center gap-2 text-charcoal/60 mb-4">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>
                        {new Date(registry.eventDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-charcoal/60 mb-6">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                    </svg>
                    <span>
                      {registry._count.items} {registry._count.items === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/registry/${registry.uniqueSlug}`}
                      className="px-4 py-2 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors text-center"
                    >
                      View Registry
                    </Link>
                    <button
                      onClick={() => copyRegistryLink(registry.uniqueSlug)}
                      className="px-4 py-2 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-colors"
                    >
                      Copy Link
                    </button>
                    <Link
                      href={`/account/registries/${registry.id}/edit`}
                      className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-semibold hover:bg-blue-100 transition-colors text-center"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => deleteRegistry(registry.id)}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-semibold hover:bg-red-100 transition-colors"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Created Date */}
                  <p className="text-charcoal/50 text-sm mt-4">
                    Created {new Date(registry.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
