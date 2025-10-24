'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { collections } from '@/data/products';

export default function Home() {
  const [currentBanner, setCurrentBanner] = useState(0);
  const banners = ['/images/banner-1.jpg', '/images/banner-2.jpg'];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div className="bg-white">
      {/* Hero Section with Banner Carousel */}
      <section className="relative h-[600px] md:h-[700px] lg:h-[800px] overflow-hidden">
        {banners.map((banner, index) => (
          <div
            key={banner}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentBanner ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={banner}
              alt="Hub of Art Banner"
              fill
              className="object-cover"
              priority={index === 0}
            />
          </div>
        ))}

        {/* Overlay Content */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="font-secondary text-5xl md:text-7xl lg:text-8xl font-bold mb-6">
              Hub of Art
            </h1>
            <p className="text-xl md:text-2xl lg:text-3xl mb-8 max-w-3xl mx-auto">
              Discover, Download, and Decorate
            </p>
            <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto">
              Curated artwork from our talented collective. Modern, sophisticated designs for your space.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/products"
                className="px-8 py-4 bg-vibrant-orange text-white rounded-lg font-semibold text-lg hover:bg-deep-orange transition-all transform hover:scale-105"
              >
                Shop Art
              </Link>
              <Link
                href="/tools/collection-creator"
                className="px-8 py-4 bg-white text-charcoal rounded-lg font-semibold text-lg hover:bg-warm-gray transition-all transform hover:scale-105"
              >
                Design Your Room
              </Link>
            </div>
          </div>
        </div>

        {/* Banner Indicators */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentBanner(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentBanner ? 'bg-vibrant-orange w-8' : 'bg-white/50'
              }`}
              aria-label={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-secondary text-4xl md:text-5xl font-bold text-charcoal mb-4">
              Explore Our Collections
            </h2>
            <p className="text-lg text-charcoal/70 max-w-2xl mx-auto">
              Discover curated collections designed to inspire and transform your space
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.slice(0, 3).map((collection) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group relative h-96 rounded-lg overflow-hidden shadow-lg hover:shadow-2xl transition-all transform hover:scale-105"
              >
                <Image
                  src={collection.image}
                  alt={collection.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                  <h3 className="font-secondary text-2xl font-bold text-white mb-2">
                    {collection.name}
                  </h3>
                  <p className="text-white/90">{collection.description}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              href="/collections"
              className="inline-block px-8 py-3 border-2 border-vibrant-orange text-vibrant-orange rounded-lg font-semibold hover:bg-vibrant-orange hover:text-white transition-all"
            >
              View All Collections
            </Link>
          </div>
        </div>
      </section>

      {/* About the Collective */}
      <section className="py-20 bg-soft-beige">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-secondary text-4xl md:text-5xl font-bold text-charcoal mb-6">
                About the Hub of Art Collective
              </h2>
              <p className="text-lg text-charcoal/80 mb-6">
                We are a collective of talented artists bringing you curated, high-quality artwork
                inspired by iconic masters while maintaining a distinctly modern aesthetic.
              </p>
              <p className="text-lg text-charcoal/80 mb-6">
                Each piece is crafted with passion and signed by our collective, ensuring you receive
                authentic, museum-quality art for your home or office.
              </p>
              <Link
                href="/about"
                className="inline-block px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
              >
                Learn More
              </Link>
            </div>
            <div className="relative h-96 rounded-lg overflow-hidden shadow-xl">
              <Image
                src="/images/banner-2.jpg"
                alt="Hub of Art Collective"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Room Designer CTA */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-vibrant-orange to-deep-orange rounded-2xl p-12 text-center text-white">
            <h2 className="font-secondary text-4xl md:text-5xl font-bold mb-6">
              Design Your Perfect Gallery Wall
            </h2>
            <p className="text-xl mb-8 max-w-3xl mx-auto">
              Use our interactive Room Designer to visualize artwork in your space. Drag, drop, arrange,
              and see how it all comes together before you buy.
            </p>
            <Link
              href="/tools/collection-creator"
              className="inline-block px-10 py-4 bg-white text-vibrant-orange rounded-lg font-bold text-lg hover:bg-warm-gray transition-all transform hover:scale-105"
            >
              Try Room Designer
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-warm-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-secondary text-4xl md:text-5xl font-bold text-charcoal text-center mb-12">
            What Our Customers Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Sarah M.', text: 'The quality is exceptional! The Room Designer helped me visualize my gallery wall perfectly.', rating: 5 },
              { name: 'Michael R.', text: 'Beautiful artwork and fast shipping. Love supporting this collective!', rating: 5 },
              { name: 'Jennifer L.', text: 'The custom framing options are perfect. Exactly what I was looking for.', rating: 5 },
            ].map((testimonial, index) => (
              <div key={index} className="bg-white p-8 rounded-lg shadow-md">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-gold-accent" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-charcoal/80 mb-4">{testimonial.text}</p>
                <p className="font-semibold text-charcoal">{testimonial.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Email Signup */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-secondary text-4xl md:text-5xl font-bold text-charcoal mb-6">
            Join Our Community
          </h2>
          <p className="text-lg text-charcoal/70 mb-8">
            Get 10% off your first order and exclusive access to new collections
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 rounded-lg border-2 border-warm-gray focus:border-vibrant-orange focus:outline-none"
            />
            <button
              type="submit"
              className="px-8 py-4 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-all"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
