'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

interface CollectionSorterProps {
  currentSort: string;
}

export default function CollectionSorter({ currentSort }: CollectionSorterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (newSort === 'featured') {
      params.delete('sort');
    } else {
      params.set('sort', newSort);
    }

    const queryString = params.toString();
    const newUrl = queryString ? `${pathname}?${queryString}` : pathname;

    router.push(newUrl);
  };

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="sort" className="text-sm font-semibold text-charcoal">
        Sort by:
      </label>
      <select
        id="sort"
        value={currentSort}
        onChange={(e) => handleSortChange(e.target.value)}
        className="px-4 py-2 border-2 border-charcoal/20 rounded-lg focus:outline-none focus:border-vibrant-orange transition-colors"
      >
        <option value="featured">Featured</option>
        <option value="newest">Newest</option>
        <option value="best-selling">Best Selling</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
      </select>
    </div>
  );
}
