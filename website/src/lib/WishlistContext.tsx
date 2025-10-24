'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from 'next-auth/react';

interface WishlistItem {
  id: string;
  productId: string;
  addedAt: string;
  product: {
    id: string;
    title: string;
    slug: string;
    basePrice: number;
    images: any[];
    sizes: any[];
    collection: any;
    status: string;
  };
}

interface WishlistContextType {
  items: WishlistItem[];
  itemCount: number;
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (productId: string) => Promise<boolean>;
  removeFromWishlist: (itemId: string) => Promise<boolean>;
  clearWishlist: () => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
  isLoading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch wishlist when user logs in
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      refreshWishlist();
    } else if (status === 'unauthenticated') {
      setItems([]);
    }
  }, [status, session]);

  const refreshWishlist = async () => {
    if (!session?.user) return;

    try {
      setIsLoading(true);
      const response = await fetch('/api/wishlist');

      if (response.ok) {
        const data = await response.json();
        setItems(data.items || []);
      }
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return items.some((item) => item.productId === productId);
  };

  const addToWishlist = async (productId: string): Promise<boolean> => {
    if (!session?.user) {
      return false;
    }

    try {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      });

      if (response.ok) {
        const data = await response.json();
        // Add new item to state
        setItems((prev) => [data.item, ...prev]);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to add to wishlist:', error);
      return false;
    }
  };

  const removeFromWishlist = async (itemId: string): Promise<boolean> => {
    if (!session?.user) {
      return false;
    }

    try {
      const response = await fetch(`/api/wishlist/${itemId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove item from state
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
      return false;
    }
  };

  const clearWishlist = async (): Promise<boolean> => {
    if (!session?.user) {
      return false;
    }

    try {
      const response = await fetch('/api/wishlist', {
        method: 'DELETE',
      });

      if (response.ok) {
        setItems([]);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to clear wishlist:', error);
      return false;
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        itemCount: items.length,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        refreshWishlist,
        isLoading,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
