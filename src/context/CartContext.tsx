import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from '../types';
import { useToast } from './ToastContext';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addToCart: (product: Product, quantity?: number) => boolean;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  getItemQuantity: (productId: string) => number;
}

const CART_STORAGE_KEY = 'shopflow_cart_v1';

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const { warning, success } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to persist cart:', e);
    }
  }, [items]);

  const addToCart = (product: Product, quantity = 1): boolean => {
    if (!product.active) {
      warning('Product Unavailable', 'This product is currently inactive.');
      return false;
    }
    if (product.stock <= 0) {
      warning('Out of Stock', 'Sorry, this product is currently out of stock.');
      return false;
    }

    const existingIndex = items.findIndex((i) => i.product.id === product.id);

    if (existingIndex > -1) {
      const existing = items[existingIndex];
      const newQty = existing.quantity + quantity;

      if (newQty > product.stock) {
        warning(
          'Maximum Stock Limit',
          `Only ${product.stock} units of "${product.name}" are currently available.`
        );
        const updated = [...items];
        updated[existingIndex] = { ...existing, quantity: product.stock };
        setItems(updated);
        return false;
      }

      const updated = [...items];
      updated[existingIndex] = { ...existing, quantity: newQty };
      setItems(updated);
      success('Cart Updated', `Added ${quantity} more of "${product.name}".`);
      return true;
    } else {
      const initialQty = Math.min(quantity, product.stock);
      setItems((prev) => [...prev, { product, quantity: initialQty }]);
      success('Added to Cart', `"${product.name}" has been added to your cart.`);
      return true;
    }
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          const maxStock = item.product.stock;
          if (quantity > maxStock) {
            warning(
              'Stock Limit Reached',
              `Maximum available quantity for ${item.product.name} is ${maxStock}.`
            );
            return { ...item, quantity: maxStock };
          }
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const isInCart = (productId: string) => items.some((i) => i.product.id === productId);

  const getItemQuantity = (productId: string) => {
    const item = items.find((i) => i.product.id === productId);
    return item ? item.quantity : 0;
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
