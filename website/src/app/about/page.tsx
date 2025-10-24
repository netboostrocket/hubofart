import Link from 'next/link';
import Image from 'next/image';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-warm-gray">
      {/* Hero Section */}
      <div className="relative h-[500px] overflow-hidden">
        <Image
          src="/images/about-collective-hero.png"
          alt="Hub of Art Collective"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/60 to-transparent"></div>

        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <h1 className="font-secondary text-5xl md:text-6xl font-bold mb-6 text-white">
              About HubOfArt
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl">
              Where creativity meets commerce. We're transforming the way people discover,
              experience, and own original art.
            </p>
          </div>
        </div>
      </div>

      {/* Mission Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
          <h2 className="font-secondary text-4xl font-bold text-charcoal mb-6">
            Our Mission
          </h2>
          <p className="text-lg text-charcoal/80 leading-relaxed mb-6">
            At HubOfArt, we believe that exceptional art should be accessible to everyone.
            Our platform connects emerging and established artists with art lovers worldwide,
            creating a vibrant community where creativity flourishes and beautiful spaces come to life.
          </p>
          <p className="text-lg text-charcoal/80 leading-relaxed">
            We're more than just an online gallery—we're a movement dedicated to democratizing
            art ownership while providing artists with the tools and audience they deserve.
          </p>
        </div>
      </div>

      {/* Values Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-secondary text-4xl font-bold text-charcoal mb-12 text-center">
          Our Values
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Value 1 */}
          <div className="bg-white rounded-xl shadow-md p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mb-6">
              <svg className="w-8 h-8 text-vibrant-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <h3 className="font-bold text-xl text-charcoal mb-3">Passion for Art</h3>
            <p className="text-charcoal/70">
              Every piece we curate is selected with care, ensuring that only the highest
              quality artwork reaches our community.
            </p>
          </div>

          {/* Value 2 */}
          <div className="bg-white rounded-xl shadow-md p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mb-6">
              <svg className="w-8 h-8 text-vibrant-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="font-bold text-xl text-charcoal mb-3">Artist Support</h3>
            <p className="text-charcoal/70">
              We empower artists with fair compensation, marketing tools, and a global
              platform to showcase their work.
            </p>
          </div>

          {/* Value 3 */}
          <div className="bg-white rounded-xl shadow-md p-8 hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-vibrant-orange/10 rounded-full flex items-center justify-center mb-6">
              <svg className="w-8 h-8 text-vibrant-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="font-bold text-xl text-charcoal mb-3">Quality Assurance</h3>
            <p className="text-charcoal/70">
              From museum-grade printing to secure packaging, we ensure your artwork
              arrives in perfect condition.
            </p>
          </div>
        </div>
      </div>

      {/* Story Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-secondary text-4xl font-bold text-charcoal mb-6">
                Our Story
              </h2>
              <p className="text-lg text-charcoal/80 leading-relaxed mb-4">
                Founded in 2024, HubOfArt emerged from a simple observation: the traditional
                art market was inaccessible to most people, while talented artists struggled
                to reach buyers beyond their local communities.
              </p>
              <p className="text-lg text-charcoal/80 leading-relaxed mb-4">
                We set out to change that. By combining cutting-edge technology with a deep
                respect for artistic expression, we've created a platform where discovering
                and purchasing art is as easy as browsing your favorite online store.
              </p>
              <p className="text-lg text-charcoal/80 leading-relaxed">
                Today, we're proud to serve thousands of art lovers and hundreds of artists
                across the globe, facilitating connections that bring beauty into homes and
                support into artists' studios.
              </p>
            </div>
            <div className="bg-gradient-to-br from-vibrant-orange/20 to-deep-orange/20 rounded-2xl p-12 text-center">
              <div className="space-y-8">
                <div>
                  <div className="text-5xl font-bold text-charcoal mb-2">10,000+</div>
                  <div className="text-lg text-charcoal/70">Artworks Sold</div>
                </div>
                <div>
                  <div className="text-5xl font-bold text-charcoal mb-2">500+</div>
                  <div className="text-lg text-charcoal/70">Artists Supported</div>
                </div>
                <div>
                  <div className="text-5xl font-bold text-charcoal mb-2">50+</div>
                  <div className="text-lg text-charcoal/70">Countries Reached</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="font-secondary text-4xl font-bold text-charcoal mb-4 text-center">
          Meet the Collective
        </h2>
        <p className="text-lg text-charcoal/70 mb-12 text-center max-w-3xl mx-auto">
          HubOfArt is powered by a diverse team of art enthusiasts, technologists,
          and business innovators united by a love for creativity.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {/* You can add team members here */}
          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-full mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
              A
            </div>
            <h3 className="font-bold text-lg text-charcoal mb-1">Art Curators</h3>
            <p className="text-sm text-charcoal/70">Selecting the finest works</p>
          </div>

          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-full mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
              T
            </div>
            <h3 className="font-bold text-lg text-charcoal mb-1">Tech Team</h3>
            <p className="text-sm text-charcoal/70">Building the platform</p>
          </div>

          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-full mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
              C
            </div>
            <h3 className="font-bold text-lg text-charcoal mb-1">Customer Success</h3>
            <p className="text-sm text-charcoal/70">Supporting our community</p>
          </div>

          <div className="text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-vibrant-orange to-deep-orange rounded-full mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
              L
            </div>
            <h3 className="font-bold text-lg text-charcoal mb-1">Logistics</h3>
            <p className="text-sm text-charcoal/70">Delivering excellence</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-br from-vibrant-orange to-deep-orange py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="font-secondary text-4xl font-bold mb-6">
            Ready to Start Your Art Journey?
          </h2>
          <p className="text-xl mb-8 text-white/90">
            Explore our curated collections and find the perfect piece for your space.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/products"
              className="px-8 py-4 bg-white text-vibrant-orange rounded-lg font-bold text-lg hover:bg-warm-gray transition-all inline-block"
            >
              Browse Artwork
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-bold text-lg hover:bg-white/10 transition-all inline-block"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
