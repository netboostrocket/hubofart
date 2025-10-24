'use client';

import { useState, useEffect } from 'react';

export interface DynamicFrame {
  id: string;
  name: string;
  color?: string;
  material: string;
  priceSmall: number;
  priceLarge: number;
  description?: string;
  source?: 'database' | 'printify' | 'printful';
}

interface DynamicFrameSelectorProps {
  selectedFrame?: DynamicFrame | null;
  onFrameChange: (frame: DynamicFrame) => void;
  isLargeSize?: boolean; // For pricing calculation
  className?: string;
}

// Default frame options (can be overridden by API data)
const DEFAULT_FRAMES: DynamicFrame[] = [
  {
    id: 'no-frame',
    name: 'No Frame',
    material: 'Canvas Only',
    priceSmall: 0,
    priceLarge: 0,
    description: 'Canvas print without frame',
    source: 'database',
  },
  {
    id: 'black-frame',
    name: 'Black Frame',
    color: '#000000',
    material: 'Wood',
    priceSmall: 45,
    priceLarge: 65,
    description: 'Classic black wooden frame',
    source: 'database',
  },
  {
    id: 'white-frame',
    name: 'White Frame',
    color: '#FFFFFF',
    material: 'Wood',
    priceSmall: 45,
    priceLarge: 65,
    description: 'Modern white wooden frame',
    source: 'database',
  },
  {
    id: 'natural-wood',
    name: 'Natural Wood',
    color: '#D4A574',
    material: 'Oak Wood',
    priceSmall: 55,
    priceLarge: 75,
    description: 'Natural oak finish',
    source: 'database',
  },
  {
    id: 'walnut-frame',
    name: 'Walnut Frame',
    color: '#5C4033',
    material: 'Walnut Wood',
    priceSmall: 65,
    priceLarge: 85,
    description: 'Rich walnut wooden frame',
    source: 'database',
  },
];

export default function DynamicFrameSelector({
  selectedFrame,
  onFrameChange,
  isLargeSize = false,
  className = '',
}: DynamicFrameSelectorProps) {
  const [frames, setFrames] = useState<DynamicFrame[]>(DEFAULT_FRAMES);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchFrames() {
      try {
        setLoading(true);

        // Fetch frames from API (could be extended to fetch from POD services)
        const response = await fetch('/api/products/frames');

        if (response.ok) {
          const data = await response.json();
          if (data.frames && data.frames.length > 0) {
            setFrames(data.frames);
          }
        }
      } catch (err) {
        console.error('Error fetching frames:', err);
        // Continue with default frames on error
      } finally {
        setLoading(false);
      }
    }

    // Auto-select "No Frame" if none selected
    if (!selectedFrame && frames.length > 0) {
      onFrameChange(frames[0]);
    }

    // Optionally fetch dynamic frames
    // fetchFrames();
  }, []);

  if (frames.length === 0) {
    return (
      <div className={className}>
        <label className="block text-sm font-semibold text-charcoal mb-2">
          Frame
        </label>
        <div className="p-4 bg-warm-gray text-charcoal/70 rounded-lg text-sm">
          No frame options available
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block text-sm font-semibold text-charcoal mb-2">
        Frame
      </label>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {frames.map((frame) => {
          const isSelected = selectedFrame?.id === frame.id;
          const price = isLargeSize ? frame.priceLarge : frame.priceSmall;

          return (
            <button
              key={frame.id}
              onClick={() => onFrameChange(frame)}
              className={`
                relative p-4 rounded-lg border-2 transition-all text-left
                ${
                  isSelected
                    ? 'border-vibrant-orange bg-vibrant-orange/5'
                    : 'border-charcoal/20 hover:border-charcoal/40'
                }
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                {frame.color && (
                  <div
                    className="w-6 h-6 rounded border border-charcoal/20"
                    style={{ backgroundColor: frame.color }}
                  ></div>
                )}
                <div className="font-semibold text-charcoal text-sm">
                  {frame.name}
                </div>
              </div>

              <div className="text-xs text-charcoal/70 mb-1">
                {frame.material}
              </div>

              {price > 0 && (
                <div className="text-xs text-vibrant-orange font-semibold">
                  +${price.toFixed(2)}
                </div>
              )}

              {price === 0 && (
                <div className="text-xs text-green-600 font-semibold">
                  Included
                </div>
              )}

              {frame.source && (
                <div className="absolute top-1 right-1">
                  <span className="text-[10px] px-1.5 py-0.5 bg-charcoal/10 rounded text-charcoal/60">
                    {frame.source}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedFrame && selectedFrame.description && (
        <div className="mt-3 p-3 bg-warm-gray rounded text-sm text-charcoal/70">
          {selectedFrame.description}
        </div>
      )}
    </div>
  );
}
