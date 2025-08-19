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
  cartCount: number;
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
      const existingItem = prevItems.find(cartItem => cartItem.priceId === item.priceId);
      
      if (existingItem) {
        // Item with the same slug AND price exists, so update quantity.
        return prevItems.map((cartItem) =>
          cartItem.priceId === existingItem.priceId
            ? {
                ...cartItem,
                quantity: (cartItem.quantity || 0) + 1,
                entries: (cartItem.entries || 0) + (item.entries || 0),
                description: `${(cartItem.entries || 0) + (item.entries || 0)} entries`,
              }
            : cartItem
          );
      } else {
        // No item with this specific price exists, so add it as a new line.
        return [...prevItems, { ...item, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (priceIdToRemove: string) => {
    setCartItems((prevItems) => {
        const updatedItems = prevItems.filter(item => item.priceId !== priceIdToRemove);
        setAppliedPromo(promo => {
        if (promo) {
          const stillApplicableItems = updatedItems.filter(
              item => promo.applicableItemIds.includes(item.id) // Assuming promo is linked to the base id (slug)
          );
          // If no items that the promo applied to are left, remove the promo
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

  const cartCount = cartItems.reduce((total, item) => total + (item.quantity || 0), 0);

  const contextValue: CartContextType = {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    updateCartItemWithPromo,
    cartCount,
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