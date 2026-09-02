import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { FirestoreOrder, OrderStatus } from "@/types/order";
import { DEV_CART_ID } from "@/services/carts/cartService";

const ORDERS_COLLECTION = "orders";

/**
 * Creates a new order document in the Firestore 'orders' collection.
 */
export async function createOrder(
  orderData: Omit<FirestoreOrder, "id">
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, ORDERS_COLLECTION), {
      ...orderData,
      status: orderData.status || "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating order in Firestore:", error);
    throw error;
  }
}

/**
 * Retrieves an order document by ID from the Firestore 'orders' collection.
 */
export async function getOrderById(orderId: string): Promise<FirestoreOrder | null> {
  try {
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      id: docSnap.id,
      cartId: data.cartId || "",
      items: Array.isArray(data.items) ? data.items : [],
      totalAmount: data.totalAmount || 0,
      currency: data.currency || "INR",
      status: data.status || "pending",
      razorpayOrderId: data.razorpayOrderId || "",
      razorpayPaymentId: data.razorpayPaymentId || "",
      customer: data.customer || { name: "", email: "", phone: "", address: "" },
      createdAt: data.createdAt?.seconds ? data.createdAt.seconds * 1000 : data.createdAt || null,
      updatedAt: data.updatedAt?.seconds ? data.updatedAt.seconds * 1000 : data.updatedAt || null,
    };
  } catch (error) {
    console.error(`Error fetching order ${orderId} from Firestore:`, error);
    return null;
  }
}

/**
 * Fetches all orders from the Firestore 'orders' collection (for customer/cart context).
 */
export async function getOrders(cartId: string = DEV_CART_ID): Promise<FirestoreOrder[]> {
  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where("cartId", "==", cartId)
    );
    const querySnapshot = await getDocs(q);
    const orders: FirestoreOrder[] = [];

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      orders.push({
        id: docSnap.id,
        cartId: data.cartId || "",
        items: Array.isArray(data.items) ? data.items : [],
        totalAmount: data.totalAmount || 0,
        currency: data.currency || "INR",
        status: data.status || "pending",
        razorpayOrderId: data.razorpayOrderId || "",
        razorpayPaymentId: data.razorpayPaymentId || "",
        customer: data.customer || { name: "", email: "", phone: "", address: "" },
        createdAt: data.createdAt?.seconds ? data.createdAt.seconds * 1000 : data.createdAt || Date.now(),
        updatedAt: data.updatedAt?.seconds ? data.updatedAt.seconds * 1000 : data.updatedAt || Date.now(),
      });
    });

    // Fallback: If query filtered by cartId returned 0, fetch all in collection
    if (orders.length === 0) {
      return await getAllOrders();
    }

    return orders;
  } catch (error) {
    console.error("Error fetching orders from Firestore:", error);
    return [];
  }
}

/**
 * Fetches all order documents in the Firestore 'orders' collection (for Admin Portal).
 */
export async function getAllOrders(): Promise<FirestoreOrder[]> {
  try {
    const querySnapshot = await getDocs(collection(db, ORDERS_COLLECTION));
    const orders: FirestoreOrder[] = [];

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      orders.push({
        id: docSnap.id,
        cartId: data.cartId || "",
        items: Array.isArray(data.items) ? data.items : [],
        totalAmount: data.totalAmount || 0,
        currency: data.currency || "INR",
        status: data.status || "pending",
        razorpayOrderId: data.razorpayOrderId || "",
        razorpayPaymentId: data.razorpayPaymentId || "",
        customer: data.customer || { name: "", email: "", phone: "", address: "" },
        createdAt: data.createdAt?.seconds ? data.createdAt.seconds * 1000 : data.createdAt || Date.now(),
        updatedAt: data.updatedAt?.seconds ? data.updatedAt.seconds * 1000 : data.updatedAt || Date.now(),
      });
    });

    // Sort newest first
    orders.sort((a, b) => {
      const timeA = typeof a.createdAt === "number" ? a.createdAt : 0;
      const timeB = typeof b.createdAt === "number" ? b.createdAt : 0;
      return timeB - timeA;
    });

    return orders;
  } catch (error) {
    console.error("Error fetching all orders from Firestore:", error);
    return [];
  }
}

/**
 * Updates the status (and optional payment ID) of an existing order in Firestore.
 */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  razorpayPaymentId?: string
): Promise<boolean> {
  try {
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    const updateData: Record<string, any> = {
      status,
      updatedAt: serverTimestamp(),
    };

    if (razorpayPaymentId) {
      updateData.razorpayPaymentId = razorpayPaymentId;
    }

    await updateDoc(docRef, updateData);
    return true;
  } catch (error) {
    console.error(`Error updating order status for ${orderId} in Firestore:`, error);
    return false;
  }
}
