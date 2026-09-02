"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Product, PRODUCTS } from "@/data/products";
import {
  getCartFromFirestore,
  saveCartToFirestore,
  addToCartFirestore,
  updateCartItemQuantityFirestore,
  removeFromCartFirestore,
  clearCartFirestore,
  DEV_CART_ID,
} from "@/services/carts/cartService";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isFirestoreSynced: boolean;
}

const CART_STORAGE_KEY = "ai_growth_commerce_cart_v1";

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isFirestoreSynced, setIsFirestoreSynced] = useState(false);

  // Load cart from Firestore on mount, falling back to localStorage
  useEffect(() => {
    async function initCart() {
      try {
        const firestoreCartItems = await getCartFromFirestore(DEV_CART_ID);

        if (firestoreCartItems && firestoreCartItems.length > 0) {
          const mappedItems: CartItem[] = firestoreCartItems
            .map((fcItem) => {
              const matchedProduct = PRODUCTS.find((p) => p.id === fcItem.productId);
              if (!matchedProduct) return null;
              return {
                product: matchedProduct,
                quantity: fcItem.quantity,
              };
            })
            .filter((item): item is CartItem => item !== null);

          if (mappedItems.length > 0) {
            setItems(mappedItems);
            setIsFirestoreSynced(true);
            setIsHydrated(true);
            return;
          }
        }

        // Fallback to localStorage if Firestore cart is empty or offline
        const stored = localStorage.getItem(CART_STORAGE_KEY);
        if (stored) {
          setItems(JSON.parse(stored));
        }
      } catch (e) {
        console.error("Failed to load cart from Firestore / localStorage", e);
      } finally {
        setIsHydrated(true);
      }
    }

    initCart();
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  }, [items, isHydrated]);

  const addToCart = (product: Product, quantity = 1) => {
    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.product.id === product.id);
      let updated: CartItem[];

      if (existingIndex > -1) {
        updated = [...prevItems];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: Math.min(newQty, product.stock),
        };
      } else {
        updated = [...prevItems, { product, quantity: Math.min(quantity, product.stock) }];
      }

      // Sync updated cart array to Firestore
      const firestoreItems = updated.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }));
      saveCartToFirestore(firestoreItems, DEV_CART_ID).then(() => setIsFirestoreSynced(true));

      // Purchase Intent signal (Step 18) — fire-and-forget, never blocks the cart.
      fetch("/api/intent/signal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "ADDED_TO_CART", productId: product.id }),
      }).catch(() => {
        /* instrumentation only — cart already succeeded above regardless */
      });

      return updated;
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prevItems) => {
      const updated = prevItems.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(quantity, item.product.stock) }
          : item
      );

      // Sync to Firestore
      const firestoreItems = updated.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price,
      }));
      saveCartToFirestore(firestoreItems, DEV_CART_ID).then(() => setIsFirestoreSynced(true));

      return updated;
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prevItems) => {
      const updated = prevItems.filter((item) => item.product.id !== productId);
      removeFromCartFirestore(productId, DEV_CART_ID).then(() => setIsFirestoreSynced(true));

      // Purchase Intent signal (behavioral upgrade) — negative/hesitation signal.
      fetch("/api/intent/signal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "REMOVED_FROM_CART", productId }),
      }).catch(() => {});

      return updated;
    });
  };

  const clearCart = () => {
    setItems([]);
    clearCartFirestore(DEV_CART_ID).then(() => setIsFirestoreSynced(true));
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
        isFirestoreSynced,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
