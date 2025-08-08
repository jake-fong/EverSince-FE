'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CartItem, AppliedPromo } from '../app/core/types';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  appliedPromo: AppliedPromo | null;
  applyPromoCode: (promo: AppliedPromo) => boolean;
  removePromoCode: () => void;
  updateCartItemWithPromo: (itemId: string, newDescription: string, newEntries: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('shoppingCart');
      if (savedCart) {
        let parsedCart: CartItem[] = [];
        try {
          parsedCart = JSON.parse(savedCart);
          parsedCart = parsedCart.map(item => ({
              ...item,
              experienceDocumentId: item.experienceDocumentId
          }));
        } catch (e) {
          console.error("CartContext: Failed to parse cart from localStorage, clearing:", e);
          localStorage.removeItem('shoppingCart');
        }
        setCartItems(parsedCart);
      }
      const savedPromo = localStorage.getItem('appliedPromo');
      if (savedPromo) {
        setAppliedPromo(JSON.parse(savedPromo));
      }
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded && typeof window !== 'undefined') {
      localStorage.setItem('shoppingCart', JSON.stringify(cartItems));
      if (appliedPromo) {
        localStorage.setItem('appliedPromo', JSON.stringify(appliedPromo));
      } else {
        localStorage.removeItem('appliedPromo');
      }
    }
  }, [cartItems, appliedPromo, isLoaded]);

  const addToCart = (item: CartItem) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prevItems;
      }
      return [...prevItems, item];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCartItems((prevItems) => {
        const updatedItems = prevItems.filter(item => item.id !== itemId);
        setAppliedPromo(promo => {
            if (promo) {
                const stillApplicableItems = updatedItems.filter(
                    item => promo.applicableItemIds.includes(item.id)
                );
                if (stillApplicableItems.length === 0) {
                    return null;
                }
            }
            return promo;
        });
        return updatedItems;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedPromo(null);
  };

  const applyPromoCode = (promo: AppliedPromo): boolean => {
    if (appliedPromo) {
      if (appliedPromo.code === promo.code) {
        console.warn('CartContext: This promo code is already applied.');
        return false;
      }
      console.warn('CartContext: A different promo code is already applied to this cart. Please remove it first.');
      return false;
    }
    
    setAppliedPromo(promo);
    return true;
  };

  const removePromoCode = () => {
    setAppliedPromo(null);
  };

  const updateCartItemWithPromo = (itemId: string, newDescription: string, newEntries: number) => {
    setCartItems(prevItems => prevItems.map(item =>
      item.id === itemId ? { ...item, description: newDescription, entries: newEntries } : item
    ));
  };

  const contextValue: CartContextType = {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    updateCartItemWithPromo,
  };

  return (
    <CartContext.Provider value={contextValue}>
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