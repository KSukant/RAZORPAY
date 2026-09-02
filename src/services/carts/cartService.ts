import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export const DEV_CART_ID = "guest_cart_dev";
const CARTS_COLLECTION = "carts";

export interface FirestoreCartItem {
  productId: string;
  quantity: number;
  price: number;
  addedAt?: string | number;
  updatedAt?: string | number;
}

export interface FirestoreCart {
  id: string;
  items: FirestoreCartItem[];
  updatedAt?: string | number;
}

/**
 * Fetches the cart document from Firestore for a given cart ID (defaults to 'guest_cart_dev').
 */
export async function getCartFromFirestore(cartId: string = DEV_CART_ID): Promise<FirestoreCartItem[]> {
  try {
    const docRef = doc(db, CARTS_COLLECTION, cartId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return Array.isArray(data.items) ? data.items : [];
    }
    return [];
  } catch (error) {
    console.error("Error fetching cart from Firestore:", error);
    return [];
  }
}

/**
 * Saves or updates the entire cart items array in Firestore.
 */
export async function saveCartToFirestore(
  items: FirestoreCartItem[],
  cartId: string = DEV_CART_ID
): Promise<void> {
  try {
    const docRef = doc(db, CARTS_COLLECTION, cartId);
    const formattedItems = items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: item.price,
      addedAt: item.addedAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    await setDoc(
      docRef,
      {
        id: cartId,
        items: formattedItems,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error saving cart to Firestore:", error);
  }
}

/**
 * Adds an item to the Firestore cart.
 * If the product is already in the cart, increases its quantity (prevents duplicate items).
 */
export async function addToCartFirestore(
  productId: string,
  price: number,
  quantityToAdd: number = 1,
  cartId: string = DEV_CART_ID
): Promise<FirestoreCartItem[]> {
  try {
    const existingItems = await getCartFromFirestore(cartId);
    const existingIndex = existingItems.findIndex((item) => item.productId === productId);

    let updatedItems: FirestoreCartItem[];

    if (existingIndex > -1) {
      // Product exists: update quantity without adding duplicate entry
      updatedItems = [...existingItems];
      const newQty = updatedItems[existingIndex].quantity + quantityToAdd;
      updatedItems[existingIndex] = {
        ...updatedItems[existingIndex],
        quantity: newQty,
        price,
        updatedAt: new Date().toISOString(),
      };
    } else {
      // Product is new: append new cart item
      const newItem: FirestoreCartItem = {
        productId,
        quantity: quantityToAdd,
        price,
        addedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      updatedItems = [...existingItems, newItem];
    }

    await saveCartToFirestore(updatedItems, cartId);
    return updatedItems;
  } catch (error) {
    console.error("Error adding to Firestore cart:", error);
    return [];
  }
}

/**
 * Updates item quantity or removes item if quantity <= 0 in Firestore cart.
 */
export async function updateCartItemQuantityFirestore(
  productId: string,
  newQuantity: number,
  cartId: string = DEV_CART_ID
): Promise<FirestoreCartItem[]> {
  try {
    const existingItems = await getCartFromFirestore(cartId);
    let updatedItems: FirestoreCartItem[];

    if (newQuantity <= 0) {
      updatedItems = existingItems.filter((item) => item.productId !== productId);
    } else {
      updatedItems = existingItems.map((item) =>
        item.productId === productId
          ? { ...item, quantity: newQuantity, updatedAt: new Date().toISOString() }
          : item
      );
    }

    await saveCartToFirestore(updatedItems, cartId);
    return updatedItems;
  } catch (error) {
    console.error("Error updating item quantity in Firestore cart:", error);
    return [];
  }
}

/**
 * Removes an item from the Firestore cart.
 */
export async function removeFromCartFirestore(
  productId: string,
  cartId: string = DEV_CART_ID
): Promise<FirestoreCartItem[]> {
  return updateCartItemQuantityFirestore(productId, 0, cartId);
}

/**
 * Clears all items in the Firestore cart.
 */
export async function clearCartFirestore(cartId: string = DEV_CART_ID): Promise<void> {
  await saveCartToFirestore([], cartId);
}
