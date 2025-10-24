'use client';

import { useState, useEffect } from 'react';

export interface DynamicSize {
  id: string | number;
  name: string;
  width: number;
  height: number;
  priceAdjustment: number;
  source?: 'database' | 'printify' | 'printful';
}

interface DynamicSizeSelectorProps {
  productId?: string;
  selectedSize?: DynamicSize | null;
  onSizeChange: (size: DynamicSize) => void;
  className?: string;
}

export default function DynamicSizeSelector({
  productId,
  selectedSize,
  onSizeChange,
  className = '',
}: DynamicSizeSelectorProps) {
  const [sizes, setSizes] = useState<DynamicSize[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchSizes() {
      try {
        setLoading(true);
        setError('');

        // Fetch sizes from API (will check database first, then POD services if needed)
        const response = await fetch(`/api/products/sizes${productId ? `?productId=${productId}` : ''}`);

        if (!response.ok) {
          throw new Error('Failed to fetch sizes');
        }

        const data = await response.json();
        const fetchedSizes: DynamicSize[] = data.sizes || [];

        setSizes(fetchedSizes);

        // Auto-select first size if none selected
        if (fetchedSizes.length > 0 && !selectedSize) {
          onSizeChange(fetchedSizes[0]);
        }
      } catch (err: any) {
        console.error('Error fetching sizes:', err);
        setError(err.message || 'Failed to load sizes');
      } finally {
        setLoading(false);
      }
    }

    fetchSizes();
  }, [productId]);

  if (loading) {
    return (
      <div className={className}>
        <label className="block text-sm font-semibold text-charcoal mb-2">
          Size
        </label>
        <div className="animate-pulse">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-20 bg-warm-gray rounded-lg"
              ></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={className}>
        <label className="block text-sm font-semibold text-charcoal mb-2">
          Size
        </label>
        <div className="p-4 bg-red-50 text-red-800 rounded-lg text-sm">
          {error}
        </div>
      </div>
    );
  }

  if (sizes.length === 0) {
    return (
      <div className={className}>
        <label className="block text-sm font-semibold text-charcoal mb-2">
          Size
        </label>
        <div className="p-4 bg-warm-gray text-charcoal/70 rounded-lg text-sm">
          No sizes available for this product
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block text-sm font-semibold text-charcoal mb-2">
        Size
      </label>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {sizes.map((size) => {
          const isSelected = selectedSize?.id === size.id;

          return (
            <button
              key={size.id}
              onClick={() => onSizeChange(size)}
              className={`
                relative p-4 rounded-lg border-2 transition-all text-left
                ${
                  isSelected
                    ? 'border-vibrant-orange bg-vibrant-orange/5'
                    : 'border-charcoal/20 hover:border-charcoal/40'
                }
              `}
            >
              <div className="font-semibold text-charcoal">{size.name}</div>
              <div className="text-xs text-charcoal/70 mt-1">
                {size.width}" × {size.height}"
              </div>
              {size.priceAdjustment > 0 && (
                <div className="text-xs text-vibrant-orange mt-1">
                  +${size.priceAdjustment.toFixed(2)}
                </div>
              )}
              {size.source && (
                <div className="absolute top-1 right-1">
                  <span className="text-[10px] px-1.5 py-0.5 bg-charcoal/10 rounded text-charcoal/60">
                    {size.source}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
