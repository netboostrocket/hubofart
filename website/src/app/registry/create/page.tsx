'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreateRegistryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    eventType: '',
    eventDate: '',
    description: '',
    privacyLevel: 'PUBLIC',
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/api/auth/signin?callbackUrl=/registry/create');
    }
  }, [status, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');

    try {
      const response = await fetch('/api/registry/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create registry');
      }

      // Redirect to the new registry
      router.push(`/registry/${data.registry.uniqueSlug}`);
    } catch (err: any) {
      setError(err.message);
      setCreating(false);
    }
  };

  if (status === 'loading') {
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
            href="/registry"
            className="inline-flex items-center text-white/80 hover:text-white mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Registry
          </Link>
          <h1 className="font-secondary text-4xl md:text-5xl font-bold mb-4">
            Create Your Registry
          </h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Set up your personalized art registry in just a few steps
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-xl shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            {/* Registry Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-charcoal mb-2">
                Registry Title *
              </label>
              <input
                type="text"
                id="title"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                placeholder="e.g., Sarah & John's Wedding Registry"
              />
              <p className="mt-1 text-sm text-charcoal/60">
                This will be displayed at the top of your registry
              </p>
            </div>

            {/* Event Type */}
            <div>
              <label htmlFor="eventType" className="block text-sm font-semibold text-charcoal mb-2">
                Event Type *
              </label>
              <select
                id="eventType"
                required
                value={formData.eventType}
                onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
              >
                <option value="">Select an event type</option>
                <option value="Wedding">Wedding</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Birthday">Birthday</option>
                <option value="Baby Shower">Baby Shower</option>
                <option value="Housewarming">Housewarming</option>
                <option value="Graduation">Graduation</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Event Date */}
            <div>
              <label htmlFor="eventDate" className="block text-sm font-semibold text-charcoal mb-2">
                Event Date (Optional)
              </label>
              <input
                type="date"
                id="eventDate"
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-charcoal mb-2">
                Description (Optional)
              </label>
              <textarea
                id="description"
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange resize-none"
                placeholder="Tell your guests about your special occasion and what kind of art you're looking for..."
              />
            </div>

            {/* Privacy Level */}
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-3">
                Privacy Settings
              </label>
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="privacyLevel"
                    value="PUBLIC"
                    checked={formData.privacyLevel === 'PUBLIC'}
                    onChange={(e) => setFormData({ ...formData, privacyLevel: e.target.value })}
                    className="mt-1 w-4 h-4 text-vibrant-orange border-charcoal/20 focus:ring-vibrant-orange"
                  />
                  <div>
                    <p className="font-semibold text-charcoal">Public</p>
                    <p className="text-sm text-charcoal/60">
                      Anyone can find and view your registry
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="privacyLevel"
                    value="UNLISTED"
                    checked={formData.privacyLevel === 'UNLISTED'}
                    onChange={(e) => setFormData({ ...formData, privacyLevel: e.target.value })}
                    className="mt-1 w-4 h-4 text-vibrant-orange border-charcoal/20 focus:ring-vibrant-orange"
                  />
                  <div>
                    <p className="font-semibold text-charcoal">Unlisted</p>
                    <p className="text-sm text-charcoal/60">
                      Only people with the link can view your registry
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="privacyLevel"
                    value="PRIVATE"
                    checked={formData.privacyLevel === 'PRIVATE'}
                    onChange={(e) => setFormData({ ...formData, privacyLevel: e.target.value })}
                    className="mt-1 w-4 h-4 text-vibrant-orange border-charcoal/20 focus:ring-vibrant-orange"
                  />
                  <div>
                    <p className="font-semibold text-charcoal">Private</p>
                    <p className="text-sm text-charcoal/60">
                      Only you can view your registry
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={creating}
                className="flex-1 px-8 py-4 bg-vibrant-orange text-white rounded-lg font-semibold text-lg hover:bg-deep-orange transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? 'Creating Registry...' : 'Create Registry'}
              </button>
              <Link
                href="/registry"
                className="px-8 py-4 bg-charcoal/10 text-charcoal rounded-lg font-semibold text-lg hover:bg-charcoal/20 transition-colors text-center"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-8 text-white">
          <h2 className="font-secondary text-2xl font-bold mb-4">
            What Happens Next?
          </h2>
          <ul className="space-y-2 text-white/90">
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Browse our artwork collection and add items to your registry</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Share your registry link with friends and family</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Track purchases and manage your registry from your account</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
