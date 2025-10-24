import Link from 'next/link';
import { getServerSession } from 'next-auth';

export const metadata = {
  title: 'Gift Registry - Hub of Art',
  description: 'Create or find a gift registry for weddings, birthdays, and special occasions.',
};

export default async function RegistryPage() {
  const session = await getServerSession();

  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-charcoal to-charcoal/90 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-secondary text-5xl md:text-6xl font-bold mb-6">
            Gift Registry
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto leading-relaxed">
            Create a personalized art registry for your special occasion or find the perfect gift for someone you love.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Create Registry */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
            <div className="p-8">
              <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              </div>
              <h2 className="font-secondary text-3xl font-bold text-charcoal mb-4">
                Create a Registry
              </h2>
              <p className="text-charcoal/70 mb-6 leading-relaxed">
                Planning a wedding, anniversary, birthday, or housewarming? Create a personalized registry and let your loved ones give you the art you've always wanted.
              </p>
              {session ? (
                <Link
                  href="/registry/create"
                  className="inline-block px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
                >
                  Create Your Registry
                </Link>
              ) : (
                <Link
                  href="/api/auth/signin?callbackUrl=/registry/create"
                  className="inline-block px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
                >
                  Sign In to Create
                </Link>
              )}
            </div>
          </div>

          {/* Find Registry */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow">
            <div className="p-8">
              <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <h2 className="font-secondary text-3xl font-bold text-charcoal mb-4">
                Find a Registry
              </h2>
              <p className="text-charcoal/70 mb-6 leading-relaxed">
                Looking for someone's registry? Search by name, event type, or registry ID to find the perfect gift from their curated selection of artwork.
              </p>
              <Link
                href="/registry/search"
                className="inline-block px-8 py-3 bg-charcoal text-white rounded-lg font-semibold hover:bg-charcoal/80 transition-all"
              >
                Search Registries
              </Link>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-16">
          <h2 className="font-secondary text-3xl font-bold text-charcoal mb-8 text-center">
            Why Create an Art Registry?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-charcoal mb-2">Personalized Selection</h3>
              <p className="text-sm text-charcoal/70">
                Curate a collection of artwork that matches your style and decor perfectly.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-charcoal mb-2">Easy Gift Giving</h3>
              <p className="text-sm text-charcoal/70">
                Your guests can easily find and purchase gifts you'll actually love.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-vibrant-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-6 h-6 text-vibrant-orange"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold text-charcoal mb-2">Track Progress</h3>
              <p className="text-sm text-charcoal/70">
                See what's been purchased and manage your registry all in one place.
              </p>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-xl p-8 text-white">
          <h2 className="font-secondary text-3xl font-bold mb-6 text-center">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold">1</span>
              </div>
              <h3 className="font-semibold mb-2">Create</h3>
              <p className="text-sm text-white/90">Set up your registry with event details</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold">2</span>
              </div>
              <h3 className="font-semibold mb-2">Curate</h3>
              <p className="text-sm text-white/90">Browse and add your favorite artwork</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold">3</span>
              </div>
              <h3 className="font-semibold mb-2">Share</h3>
              <p className="text-sm text-white/90">Share your unique registry link</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl font-bold">4</span>
              </div>
              <h3 className="font-semibold mb-2">Receive</h3>
              <p className="text-sm text-white/90">Enjoy beautiful art from loved ones</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
