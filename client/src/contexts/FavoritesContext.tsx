import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { Product } from '../types';
import { useAuth } from './AuthContext';
import api from '../services/api';

interface FavoritesContextType {
  favorites: Product[];
  addToFavorites: (product: Product) => void;
  removeFromFavorites: (productId: number) => void;
  isFavorite: (productId: number) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Product[]>(() => {
    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      try {
        return JSON.parse(savedFavorites);
      } catch (e) {
        console.error('Failed to parse favorites', e);
        return [];
      }
    }
    return [];
  });

  const { user } = useAuth();
  const initialized = useRef(false);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
    
    // Sync to backend if logged in
    if (user?.id && initialized.current) {
      api.post(`/users/${user.id}/favorites`, { 
        productIds: favorites.map(p => p.id) 
      }).catch(err => console.error("Failed to sync favorites to backend", err));
    }
    initialized.current = true;
  }, [favorites, user?.id]);

  const addToFavorites = (product: Product) => {
    setFavorites((prev) => {
      if (prev.some((item) => item.id === product.id)) return prev;
      return [...prev, product];
    });
  };

  const removeFromFavorites = (productId: number) => {
    setFavorites((prev) => prev.filter((item) => item.id !== productId));
  };

  const isFavorite = (productId: number) => {
    return favorites.some((item) => item.id === productId);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, addToFavorites, removeFromFavorites, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
