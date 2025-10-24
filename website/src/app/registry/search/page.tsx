'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Registry {
  id: string;
  title: string;
  eventType: string;
  eventDate: string | null;
  uniqueSlug: string;
  privacyLevel: string;
  user: {
    firstName: string | null;
    lastName: string | null;
  };
  _count: {
    items: number;
  };
}

export default function RegistrySearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'name' | 'event' | 'id'>('name');
  const [results, setResults] = useState<Registry[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      setError('Please enter a search term');
      return;
    }

    setSearching(true);
    setError('');
    setSearched(false);

    try {
      const params = new URLSearchParams({
        query: searchQuery,
        type: searchType,
      });

      const response = await fetch(`/api/registry/search?${params}`);
      const data = await response.json();

      if (response.ok) {
        setResults(data.registries || []);
        setSearched(true);
      } else {
        setError(data.error || 'Failed to search registries');
      }
    } catch (err) {
      setError('Failed to search registries');
    } finally {
      setSearching(false);
    }
  };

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
            Find a Registry
          </h1>
          <p className="text-xl text-white/90 max-w-3xl">
            Search for a gift registry by name, event type, or registry ID
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Search Form */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-8">
          <form onSubmit={handleSearch} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-charcoal mb-3">
                Search By
              </label>
              <div className="flex flex-wrap gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="searchType"
                    value="name"
                    checked={searchType === 'name'}
                    onChange={(e) => setSearchType(e.target.value as 'name')}
                    className="w-4 h-4 text-vibrant-orange border-charcoal/20 focus:ring-vibrant-orange"
                  />
                  <span className="text-charcoal">Name</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="searchType"
                    value="event"
                    checked={searchType === 'event'}
                    onChange={(e) => setSearchType(e.target.value as 'event')}
                    className="w-4 h-4 text-vibrant-orange border-charcoal/20 focus:ring-vibrant-orange"
                  />
                  <span className="text-charcoal">Event Type</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="searchType"
                    value="id"
                    checked={searchType === 'id'}
                    onChange={(e) => setSearchType(e.target.value as 'id')}
                    className="w-4 h-4 text-vibrant-orange border-charcoal/20 focus:ring-vibrant-orange"
                  />
                  <span className="text-charcoal">Registry ID</span>
                </label>
              </div>
            </div>

            <div>
              <label htmlFor="searchQuery" className="block text-sm font-semibold text-charcoal mb-2">
                {searchType === 'name' && 'Enter Name'}
                {searchType === 'event' && 'Enter Event Type (e.g., Wedding, Birthday)'}
                {searchType === 'id' && 'Enter Registry ID or Link'}
              </label>
              <input
                type="text"
                id="searchQuery"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
                placeholder={
                  searchType === 'name' ? 'e.g., Smith' :
                  searchType === 'event' ? 'e.g., Wedding' :
                  'e.g., abc123def'
                }
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={searching}
              className="w-full px-8 py-4 bg-vibrant-orange text-white rounded-lg font-semibold text-lg hover:bg-deep-orange transition-colors disabled:opacity-50"
            >
              {searching ? 'Searching...' : 'Search Registries'}
            </button>
          </form>
        </div>

        {/* Search Results */}
        {searched && (
          <div className="space-y-4">
            {results.length === 0 ? (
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
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <h3 className="text-xl font-bold text-charcoal mb-2">
                  No Registries Found
                </h3>
                <p className="text-charcoal/70">
                  Try adjusting your search terms or search type
                </p>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <p className="text-charcoal/70">
                    Found {results.length} {results.length === 1 ? 'registry' : 'registries'}
                  </p>
                </div>

                {results.map((registry) => (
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
                          {registry.user.firstName && (
                            <p className="text-charcoal/70 mb-2">
                              By {registry.user.firstName} {registry.user.lastName}
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          <span className="inline-block px-3 py-1 bg-vibrant-orange/10 text-vibrant-orange text-sm font-semibold rounded-full">
                            {registry.eventType}
                          </span>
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

                      {registry.privacyLevel === 'PUBLIC' ? (
                        <Link
                          href={`/registry/${registry.uniqueSlug}`}
                          className="inline-block px-6 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors"
                        >
                          View Registry
                        </Link>
                      ) : (
                        <div className="text-charcoal/60 text-sm">
                          This registry is {registry.privacyLevel.toLowerCase()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {/* Help Section */}
        <div className="mt-12 bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-8 text-white">
          <h2 className="font-secondary text-2xl font-bold mb-4">
            Search Tips
          </h2>
          <ul className="space-y-2 text-white/90">
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Search by last name or full name to find a specific person's registry</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Search by event type (Wedding, Birthday, etc.) to browse registries</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Use the registry ID if you have a direct link or code</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Only public registries will appear in search results</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
