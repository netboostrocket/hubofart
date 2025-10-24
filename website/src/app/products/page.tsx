'use client';

import { useState, useMemo, useEffect } from 'react';
import ProductCard from '@/components/ui/ProductCard';
import { Product } from '@/types/product';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [selectedOrientation, setSelectedOrientation] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch products from database
  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);

        // Fetch products
        const productsRes = await fetch('/api/products');
        if (productsRes.ok) {
          const data = await productsRes.json();

          // Transform database products to match Product type
          const transformedProducts = data.products.map((p: any) => ({
            id: p.id,
            title: p.title,
            description: p.description,
            slug: p.slug,
            collection: p.collection?.name || 'Uncategorized',
            style: p.tags?.split(',').map((t: string) => t.trim()) || [],
            orientation: p.orientation?.toLowerCase() || 'portrait',
            basePrice: parseFloat(p.basePrice),
            images: p.images.map((img: any) => ({
              id: img.id,
              url: img.imageUrl,
              alt: img.altText,
              type: img.imageType?.toLowerCase() || 'main',
              order: img.displayOrder,
            })),
            sizes: p.sizes.map((size: any) => ({
              id: size.id,
              name: size.sizeName,
              widthInches: parseFloat(size.widthInches),
              heightInches: parseFloat(size.heightInches),
              priceAdjustment: parseFloat(size.priceAdjustment),
              enabled: size.enabled,
            })),
            frames: [], // Will be populated from constants
            colors: p.colorPalette ? [
              p.colorPalette.dominant,
              p.colorPalette.secondary,
              p.colorPalette.accent,
            ].filter(Boolean) : [],
            tags: p.tags?.split(',').map((t: string) => t.trim()) || [],
            inStock: p.status === 'ACTIVE',
            featured: p.featured || false,
            bestseller: p.bestseller || false,
            newArrival: false,
            rating: p.averageRating || 0,
            reviewCount: p._count?.reviews || 0,
            createdAt: p.createdAt,
          }));

          setProducts(transformedProducts);
        }

        // Fetch collections
        const collectionsRes = await fetch('/api/collections');
        if (collectionsRes.ok) {
          const collectionsData = await collectionsRes.json();
          setCollections(collectionsData.collections || []);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Filter by collection
    if (selectedCollection !== 'all') {
      filtered = filtered.filter(
        (p) => p.collection.toLowerCase().replace(/[^a-z0-9]/g, '-') === selectedCollection
      );
    }

    // Filter by orientation
    if (selectedOrientation !== 'all') {
      filtered = filtered.filter((p) => p.orientation === selectedOrientation);
    }

    // Filter by price range
    filtered = filtered.filter(
      (p) => p.basePrice >= priceRange[0] && p.basePrice <= priceRange[1]
    );

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Sort products
    switch (sortBy) {
      case 'featured':
        filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'price-low':
        filtered.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case 'bestselling':
        filtered.sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0));
        break;
    }

    return filtered;
  }, [products, selectedCollection, selectedOrientation, sortBy, priceRange, searchQuery]);

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-charcoal text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-secondary text-4xl md:text-5xl font-bold mb-4">Shop Art</h1>
          <p className="text-lg text-warm-gray max-w-2xl">
            Discover our curated collection of modern, sophisticated artwork. Each piece is crafted
            with passion and signed by the Hub of Art collective.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="bg-warm-gray rounded-lg p-6 sticky top-24">
              <h2 className="font-bold text-xl mb-6">Filters</h2>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">Search</label>
                <input
                  type="text"
                  placeholder="Search artwork..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 rounded border border-charcoal/20 focus:border-vibrant-orange focus:outline-none"
                />
              </div>

              {/* Collection Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">Collection</label>
                <select
                  value={selectedCollection}
                  onChange={(e) => setSelectedCollection(e.target.value)}
                  className="w-full px-4 py-2 rounded border border-charcoal/20 focus:border-vibrant-orange focus:outline-none"
                >
                  <option value="all">All Collections</option>
                  {collections.map((collection) => (
                    <option key={collection.id} value={collection.slug}>
                      {collection.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Orientation Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">Orientation</label>
                <select
                  value={selectedOrientation}
                  onChange={(e) => setSelectedOrientation(e.target.value)}
                  className="w-full px-4 py-2 rounded border border-charcoal/20 focus:border-vibrant-orange focus:outline-none"
                >
                  <option value="all">All Orientations</option>
                  <option value="landscape">Landscape</option>
                  <option value="portrait">Portrait</option>
                  <option value="square">Square</option>
                  <option value="panoramic">Panoramic</option>
                </select>
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">
                  Price Range: ${priceRange[0]} - ${priceRange[1]}
                </label>
                <input
                  type="range"
                  min="0"
                  max="500"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                  className="w-full accent-vibrant-orange"
                />
              </div>

              {/* Reset Filters */}
              <button
                onClick={() => {
                  setSelectedCollection('all');
                  setSelectedOrientation('all');
                  setPriceRange([0, 500]);
                  setSearchQuery('');
                }}
                className="w-full px-4 py-2 border-2 border-vibrant-orange text-vibrant-orange rounded font-semibold hover:bg-vibrant-orange hover:text-white transition-all"
              >
                Reset Filters
              </button>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Sort and Results Count */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <p className="text-charcoal/70">
                {isLoading ? (
                  'Loading products...'
                ) : (
                  <>
                    Showing <span className="font-semibold">{filteredProducts.length}</span> products
                  </>
                )}
              </p>
              <div className="flex items-center gap-2">
                <label className="text-sm font-semibold">Sort by:</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 rounded border border-charcoal/20 focus:border-vibrant-orange focus:outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="bestselling">Best Selling</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-square bg-charcoal/10 rounded-lg mb-4"></div>
                    <div className="h-4 bg-charcoal/10 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-charcoal/10 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <svg className="w-16 h-16 text-charcoal/30 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="font-bold text-xl text-charcoal mb-2">No products found</h3>
                <p className="text-charcoal/70 mb-4">
                  Try adjusting your filters or search term
                </p>
                <button
                  onClick={() => {
                    setSelectedCollection('all');
                    setSelectedOrientation('all');
                    setPriceRange([0, 500]);
                    setSearchQuery('');
                  }}
                  className="px-6 py-2 bg-vibrant-orange text-white rounded font-semibold hover:bg-deep-orange transition-all"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
