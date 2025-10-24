/**
 * Printful API Client
 * Documentation: https://developers.printful.com
 */

const PRINTFUL_API_BASE = 'https://api.printful.com';

export interface PrintfulProduct {
  sync_product: {
    id: number;
    external_id: string;
    name: string;
    variants: number;
    synced: number;
    thumbnail_url: string;
    is_ignored: boolean;
  };
  sync_variants: PrintfulVariant[];
}

export interface PrintfulVariant {
  id: number;
  external_id: string;
  sync_product_id: number;
  name: string;
  synced: boolean;
  variant_id: number;
  retail_price: string;
  currency: string;
  is_ignored: boolean;
  sku: string | null;
  product: {
    variant_id: number;
    product_id: number;
    image: string;
    name: string;
  };
  files: any[];
  options: any[];
}

export interface PrintfulCatalogProduct {
  id: number;
  type: string;
  type_name: string;
  brand: string | null;
  model: string;
  image: string;
  variant_count: number;
  currency: string;
  files: any[];
  options: any[];
  dimensions: any;
  is_discontinued: boolean;
  description: string;
}

export interface PrintfulSize {
  id: number;
  title: string;
  width: number;
  height: number;
  price: number;
}

class PrintfulClient {
  private apiToken: string;

  constructor() {
    this.apiToken = process.env.PRINTFUL_API_TOKEN || '';
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${PRINTFUL_API_BASE}${endpoint}`;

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
      throw new Error(`Printful API error: ${response.status} ${error}`);
    }

    const data = await response.json();
    return data;
  }

  /**
   * Get store info
   */
  async getStoreInfo() {
    return this.request('/store');
  }

  /**
   * Get all products from catalog
   */
  async getCatalogProducts(): Promise<PrintfulCatalogProduct[]> {
    const response = await this.request('/products');
    return response.result || [];
  }

  /**
   * Get product by ID from catalog
   */
  async getCatalogProduct(productId: number): Promise<any> {
    const response = await this.request(`/products/${productId}`);
    return response.result;
  }

  /**
   * Get product variants
   */
  async getProductVariants(productId: number): Promise<any[]> {
    const response = await this.request(`/products/${productId}`);
    return response.result?.variants || [];
  }

  /**
   * Get all sync products (your products)
   */
  async getSyncProducts(): Promise<PrintfulProduct[]> {
    const response = await this.request('/store/products');
    return response.result || [];
  }

  /**
   * Get sync product by ID
   */
  async getSyncProduct(productId: number): Promise<PrintfulProduct> {
    const response = await this.request(`/store/products/${productId}`);
    return response.result;
  }

  /**
   * Create sync product
   */
  async createSyncProduct(productData: any): Promise<PrintfulProduct> {
    const response = await this.request('/store/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
    return response.result;
  }

  /**
   * Update sync product
   */
  async updateSyncProduct(productId: number, productData: any): Promise<PrintfulProduct> {
    const response = await this.request(`/store/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
    return response.result;
  }

  /**
   * Delete sync product
   */
  async deleteSyncProduct(productId: number): Promise<void> {
    await this.request(`/store/products/${productId}`, {
      method: 'DELETE',
    });
  }

  /**
   * Create order
   */
  async createOrder(orderData: any): Promise<any> {
    const response = await this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
    return response.result;
  }

  /**
   * Get shipping rates
   */
  async getShippingRates(recipient: any, items: any[]): Promise<any> {
    const response = await this.request('/shipping/rates', {
      method: 'POST',
      body: JSON.stringify({ recipient, items }),
    });
    return response.result;
  }

  /**
   * Upload file
   */
  async uploadFile(fileUrl: string, fileName: string): Promise<any> {
    const response = await this.request('/files', {
      method: 'POST',
      body: JSON.stringify({
        type: 'default',
        url: fileUrl,
        filename: fileName,
      }),
    });
    return response.result;
  }

  /**
   * Get canvas/poster sizes
   * Common product IDs:
   * - 1: Poster
   * - 19: Canvas
   * - 71: Framed Poster
   */
  async getCanvasSizes(): Promise<PrintfulSize[]> {
    try {
      // Get canvas product (ID 19)
      const canvasData = await this.getCatalogProduct(19);

      // Transform variants to our Size format
      const sizes: PrintfulSize[] = canvasData.variants?.map((variant: any) => {
        // Parse dimensions from variant name (e.g., "12×16″")
        const dimensionMatch = variant.name.match(/(\d+)×(\d+)/);
        const width = dimensionMatch ? parseInt(dimensionMatch[1]) : 0;
        const height = dimensionMatch ? parseInt(dimensionMatch[2]) : 0;

        return {
          id: variant.id,
          title: variant.name,
          width,
          height,
          price: parseFloat(variant.price) || 0,
        };
      }) || [];

      return sizes;
    } catch (error) {
      console.error('Error fetching Printful canvas sizes:', error);
      return [];
    }
  }

  /**
   * Get poster sizes
   */
  async getPosterSizes(): Promise<PrintfulSize[]> {
    try {
      // Get poster product (ID 1)
      const posterData = await this.getCatalogProduct(1);

      // Transform variants to our Size format
      const sizes: PrintfulSize[] = posterData.variants?.map((variant: any) => {
        // Parse dimensions from variant name
        const dimensionMatch = variant.name.match(/(\d+)×(\d+)/);
        const width = dimensionMatch ? parseInt(dimensionMatch[1]) : 0;
        const height = dimensionMatch ? parseInt(dimensionMatch[2]) : 0;

        return {
          id: variant.id,
          title: variant.name,
          width,
          height,
          price: parseFloat(variant.price) || 0,
        };
      }) || [];

      return sizes;
    } catch (error) {
      console.error('Error fetching Printful poster sizes:', error);
      return [];
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      await this.getStoreInfo();
      return { success: true, message: 'Successfully connected to Printful API' };
    } catch (error: any) {
      return { success: false, message: error.message };
    }
  }
}

export const printfulClient = new PrintfulClient();
