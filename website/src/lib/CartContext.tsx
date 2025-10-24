'use client';

import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Product, ProductSize, FrameOption } from '@/types/product';

export interface CartItemType {
  id: string; // unique cart item id
  product: Product;
  size: ProductSize;
  frame: FrameOption | null;
  quantity: number;
  price: number; // calculated price per item
}

interface CartContextType {
  items: CartItemType[];
  addToCart: (
    product: Product,
    size: ProductSize,
    frame: FrameOption | null,
    quantity: number
  ) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItemType[]>([]);

  const calculateItemPrice = (
    product: Product,
    size: ProductSize,
    frame: FrameOption | null
  ): number => {
    let price = product.basePrice + size.priceAdjustment;

    if (frame && frame.id !== 'no-frame') {
      const isLargeSize = size.widthInches >= 24 || size.heightInches >= 24;
      price += isLargeSize ? frame.priceLarge : frame.priceSmall;
    }

    return price;
  };

  const addToCart = useCallback(
    (
      product: Product,
      size: ProductSize,
      frame: FrameOption | null,
      quantity: number
    ) => {
      setItems((prevItems) => {
        // Check if item already exists
        const existingItemIndex = prevItems.findIndex(
          (item) =>
            item.product.id === product.id &&
            item.size.id === size.id &&
            item.frame?.id === frame?.id
        );

        if (existingItemIndex > -1) {
          // Update quantity of existing item
          const newItems = [...prevItems];
          newItems[existingItemIndex].quantity += quantity;
          return newItems;
        } else {
          // Add new item
          const newItem: CartItemType = {
            id: `${product.id}-${size.id}-${frame?.id || 'no-frame'}-${Date.now()}`,
            product,
            size,
            frame,
            quantity,
            price: calculateItemPrice(product, size, frame),
          };
          return [...prevItems, newItem];
        }
      });
    },
    []
  );

  const removeFromCart = useCallback((itemId: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
    } else {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
