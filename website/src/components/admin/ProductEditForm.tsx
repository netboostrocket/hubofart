'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Product {
  id: string;
  title: string;
  description: string;
  slug: string;
  collectionId: string | null;
  style: string | null;
  orientation: string | null;
  basePrice: any;
  status: string;
  tags: string;
  featured: boolean;
  bestseller: boolean;
}

interface Collection {
  id: string;
  name: string;
}

interface ProductEditFormProps {
  product: Product;
  collections: Collection[];
}

export default function ProductEditForm({ product, collections }: ProductEditFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: product.title,
    description: product.description,
    slug: product.slug,
    collectionId: product.collectionId || '',
    style: product.style || '',
    orientation: product.orientation || '',
    basePrice: parseFloat(product.basePrice.toString()),
    status: product.status,
    tags: product.tags,
    featured: product.featured,
    bestseller: product.bestseller,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update product');
      }

      setSuccess('Product updated successfully!');

      // Refresh the page to show updated data
      setTimeout(() => {
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete product');
      }

      router.push('/admin/products');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-8">
      <h2 className="text-xl font-bold text-charcoal mb-6">Product Information</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Messages */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
            {success}
          </div>
        )}

        {/* Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-semibold text-charcoal mb-2">
            Title *
          </label>
          <input
            type="text"
            id="title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-semibold text-charcoal mb-2">
            Description *
          </label>
          <textarea
            id="description"
            required
            rows={6}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange resize-none"
          />
        </div>

        {/* Slug */}
        <div>
          <label htmlFor="slug" className="block text-sm font-semibold text-charcoal mb-2">
            Slug *
          </label>
          <input
            type="text"
            id="slug"
            required
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange font-mono text-sm"
          />
          <p className="mt-1 text-sm text-charcoal/60">
            URL-friendly version (lowercase, hyphens only)
          </p>
        </div>

        {/* Collection & Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="collectionId" className="block text-sm font-semibold text-charcoal mb-2">
              Collection
            </label>
            <select
              id="collectionId"
              value={formData.collectionId}
              onChange={(e) => setFormData({ ...formData, collectionId: e.target.value })}
              className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
            >
              <option value="">No Collection</option>
              {collections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="style" className="block text-sm font-semibold text-charcoal mb-2">
              Style
            </label>
            <input
              type="text"
              id="style"
              value={formData.style}
              onChange={(e) => setFormData({ ...formData, style: e.target.value })}
              className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
              placeholder="e.g., Abstract, Modern"
            />
          </div>
        </div>

        {/* Orientation & Base Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="orientation" className="block text-sm font-semibold text-charcoal mb-2">
              Orientation
            </label>
            <select
              id="orientation"
              value={formData.orientation}
              onChange={(e) => setFormData({ ...formData, orientation: e.target.value })}
              className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
            >
              <option value="">Select Orientation</option>
              <option value="landscape">Landscape</option>
              <option value="portrait">Portrait</option>
              <option value="square">Square</option>
              <option value="panoramic">Panoramic</option>
            </select>
          </div>

          <div>
            <label htmlFor="basePrice" className="block text-sm font-semibold text-charcoal mb-2">
              Base Price *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/60">$</span>
              <input
                type="number"
                id="basePrice"
                required
                min="0"
                step="0.01"
                value={formData.basePrice}
                onChange={(e) => setFormData({ ...formData, basePrice: parseFloat(e.target.value) })}
                className="w-full pl-8 pr-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-semibold text-charcoal mb-2">
            Status *
          </label>
          <select
            id="status"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
          >
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        {/* Tags */}
        <div>
          <label htmlFor="tags" className="block text-sm font-semibold text-charcoal mb-2">
            Tags
          </label>
          <input
            type="text"
            id="tags"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            className="w-full px-4 py-3 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange"
            placeholder="modern, abstract, colorful (comma-separated)"
          />
        </div>

        {/* Checkboxes */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="featured"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4 text-vibrant-orange border-charcoal/20 rounded focus:ring-vibrant-orange"
            />
            <label htmlFor="featured" className="text-sm text-charcoal">
              Feature this product on homepage
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="bestseller"
              checked={formData.bestseller}
              onChange={(e) => setFormData({ ...formData, bestseller: e.target.checked })}
              className="w-4 h-4 text-vibrant-orange border-charcoal/20 rounded focus:ring-vibrant-orange"
            />
            <label htmlFor="bestseller" className="text-sm text-charcoal">
              Mark as bestseller
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-6 border-t border-charcoal/10">
          <button
            type="button"
            onClick={handleDelete}
            className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Delete Product
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => router.push('/admin/products')}
              className="px-6 py-3 bg-charcoal/10 text-charcoal rounded-lg font-semibold hover:bg-charcoal/20 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-vibrant-orange text-white rounded-lg font-semibold hover:bg-deep-orange transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
