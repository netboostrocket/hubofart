/**
 * Printify API Client
 * Documentation: https://developers.printify.com
 */

const PRINTIFY_API_BASE = 'https://api.printify.com/v1';

export interface PrintifyProduct {
  id: string;
  title: string;
  description: string;
  tags: string[];
  options: any[];
  variants: PrintifyVariant[];
  images: PrintifyImage[];
  created_at: string;
  updated_at: string;
  visible: boolean;
  is_locked: boolean;
  blueprint_id: number;
  user_id: number;
  shop_id: number;
  print_provider_id: number;
  print_areas: any[];
  sales_channel_properties: any[];
}

export interface PrintifyVariant {
  id: number;
  sku: string;
  cost: number;
  price: number;
  title: string;
  grams: number;
  is_enabled: boolean;
  is_default: boolean;
  is_available: boolean;
  options: number[];
}

export interface PrintifyImage {
  src: string;
  variant_ids: number[];
  position: string;
  is_default: boolean;
}

export interface PrintifyBlueprint {
  id: number;
  title: string;
  description: string;
  brand: string;
  model: string;
  images: string[];
}

export interface PrintifySize {
  id: number;
  title: string;
  width: number;
  height: number;
}

class PrintifyClient {
  private apiToken: string;
  private shopId: string;

  constructor() {
    this.apiToken = process.env.PRINTIFY_API_TOKEN || '';
    this.shopId = process.env.PRINTIFY_SHOP_ID || '';
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${PRINTIFY_API_BASE}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Printify API error: ${response.status} ${error}`);
    }

    return response.json();
  }

  /**
   * Get all shops
   */
  async getShops() {
    return this.request('/shops.json');
  }

  /**
   * Get all blueprints (product types like canvas, posters, etc.)
   */
  async getBlueprints(): Promise<PrintifyBlueprint[]> {
    return this.request('/catalog/blueprints.json');
  }

  /**
   * Get blueprint by ID
   */
  async getBlueprint(blueprintId: number): Promise<PrintifyBlueprint> {
    return this.request(`/catalog/blueprints/${blueprintId}.json`);
  }

  /**
   * Get print providers for a blueprint
   */
  async getPrintProviders(blueprintId: number) {
    return this.request(`/catalog/blueprints/${blueprintId}/print_providers.json`);
  }

  /**
   * Get variants (sizes) for a blueprint and print provider
   */
  async getVariants(blueprintId: number, printProviderId: number): Promise<any> {
    return this.request(
      `/catalog/blueprints/${blueprintId}/print_providers/${printProviderId}/variants.json`
    );
  }

  /**
   * Get all products in shop
   */
  async getProducts(): Promise<PrintifyProduct[]> {
    return this.request(`/shops/${this.shopId}/products.json`);
  }

  /**
   * Get product by ID
   */
  async getProduct(productId: string): Promise<PrintifyProduct> {
    return this.request(`/shops/${this.shopId}/products/${productId}.json`);
  }

  /**
   * Create a new product
   */
  async createProduct(productData: any): Promise<PrintifyProduct> {
    return this.request(`/shops/${this.shopId}/products.json`, {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  /**
   * Update a product
   */
  async updateProduct(productId: string, productData: any): Promise<PrintifyProduct> {
    return this.request(`/shops/${this.shopId}/products/${productId}.json`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  /**
   * Delete a product
   */
  async deleteProduct(productId: string): Promise<void> {
    return this.request(`/shops/${this.shopId}/products/${productId}.json`, {
      method: 'DELETE',
    });
  }

  /**
   * Publish a product
   */
  async publishProduct(productId: string): Promise<any> {
    return this.request(`/shops/${this.shopId}/products/${productId}/publish.json`, {
      method: 'POST',
      body: JSON.stringify({ title: true, description: true, images: true, variants: true, tags: true }),
    });
  }

  /**
   * Upload an image
   */
  async uploadImage(imageUrl: string, fileName: string): Promise<any> {
    return this.request(`/uploads/images.json`, {
      method: 'POST',
      body: JSON.stringify({
        file_name: fileName,
        url: imageUrl,
      }),
    });
  }

  /**
   * Get canvas/poster sizes
   * Typically blueprint IDs:
   * - 3: Posters
   * - 19: Canvas
   * - 384: Framed Posters
   */
  async getCanvasSizes(): Promise<PrintifySize[]> {
    try {
      // Get canvas blueprint (ID 19)
      const canvasData = await this.getVariants(19, 1); // Using print provider ID 1 as default

      // Transform variants to our Size format
      const sizes: PrintifySize[] = canvasData.variants?.map((variant: any) => ({
        id: variant.id,
        title: variant.title,
        width: variant.options?.find((opt: any) => opt.type === 'width')?.value || 0,
        height: variant.options?.find((opt: any) => opt.type === 'height')?.value || 0,
      })) || [];

      return sizes;
    } catch (error) {
      console.error('Error fetching Printify canvas sizes:', error);
      return [];
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      await this.getShops();
      return { success: true, message: 'Successfully connected to Printify API' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export const printifyClient = new PrintifyClient();
