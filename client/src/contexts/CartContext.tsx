import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product } from '../types';

export interface CartItem extends Product {
  cartItemId: string;
  quantity: number;
  selectedSize?: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, selectedSize?: string, qty?: number) => void;
  addMultipleToCart: (products: Product[]) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  total: number;
  itemCount: number;
  showAddedModal: boolean;
  setShowAddedModal: (show: boolean) => void;
  lastAddedProduct: Product | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [showAddedModal, setShowAddedModal] = useState(false);
  const [lastAddedProduct, setLastAddedProduct] = useState<Product | null>(null);

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product: Product, selectedSize?: string, qty: number = 1) => {
    setLastAddedProduct(product);
    setShowAddedModal(true);
    const cartItemId = `${product.id}${selectedSize ? '-' + selectedSize : ''}`;
    setItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { ...product, quantity: qty, selectedSize, cartItemId }];
    });
  };

  const addMultipleToCart = (products: Product[]) => {
    if (products.length > 0) {
      setLastAddedProduct(products[0]); // Show the first one or a "bundle" summary if needed
      setShowAddedModal(true);
    }
    setItems((prev) => {
      let newItems = [...prev];
      products.forEach(product => {
        const cartItemId = `${product.id}`;
        const existingIndex = newItems.findIndex(item => item.cartItemId === cartItemId);
        if (existingIndex >= 0) {
          newItems[existingIndex] = { 
            ...newItems[existingIndex], 
            quantity: newItems[existingIndex].quantity + 1 
          };
        } else {
          newItems.push({ ...product, quantity: 1, cartItemId });
        }
      });
      return newItems;
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.cartItemId === cartItemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  // Calculate wholesale total
  const total = items.reduce((sum, item) => {
    let priceToUse = Number(item.price);
    if (item.quantity >= 50) priceToUse = priceToUse * 0.93;
    else if (item.quantity >= 20) priceToUse = priceToUse * 0.95;
    else if (item.quantity >= 10) priceToUse = priceToUse * 0.97;
    
    return sum + (priceToUse * item.quantity);
  }, 0);
  
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ 
      items, 
      addToCart, 
      addMultipleToCart, 
      removeFromCart, 
      updateQuantity, 
      clearCart, 
      total, 
      itemCount,
      showAddedModal,
      setShowAddedModal,
      lastAddedProduct
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
