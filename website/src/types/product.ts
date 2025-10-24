export interface Product {
  id: string;
  title: string;
  description: string;
  slug: string;
  collection: string;
  style: string[];
  orientation: 'portrait' | 'landscape' | 'square' | 'panoramic';
  basePrice: number;
  images: ProductImage[];
  sizes: ProductSize[];
  frames: FrameOption[];
  colors: string[];
  tags: string[];
  inStock: boolean;
  featured: boolean;
  bestseller: boolean;
  newArrival: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  type: 'main' | 'lifestyle' | 'mockup' | 'detail';
  order: number;
}

export interface ProductSize {
  id: string;
  name: string;
  widthInches: number;
  heightInches: number;
  priceAdjustment: number;
  enabled: boolean;
}

export interface FrameOption {
  id: string;
  name: string;
  color: string;
  material: string;
  priceSmall: number;
  priceLarge: number;
  image?: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
}

export interface CartItem {
  productId: string;
  product: Product;
  sizeId: string;
  frameId?: string;
  quantity: number;
}

export interface FilterOptions {
  collections: string[];
  styles: string[];
  colors: string[];
  orientations: string[];
  priceRange: [number, number];
  sortBy: 'featured' | 'newest' | 'price-low' | 'price-high' | 'bestselling';
}
