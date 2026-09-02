import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { FirestoreProduct } from "@/types/product";

const PRODUCTS_COLLECTION = "products";

/**
 * Fetches all products from the Firestore 'products' collection.
 */
export async function getProducts(): Promise<FirestoreProduct[]> {
  try {
    const querySnapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
    const products: FirestoreProduct[] = [];

    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      products.push({
        id: docSnap.id,
        name: data.name || "",
        description: data.description || "",
        price: typeof data.price === "number" ? data.price : Number(data.price) || 0,
        image: data.image || "",
        category: data.category || "",
        stock: typeof data.stock === "number" ? data.stock : Number(data.stock) || 0,
        features: Array.isArray(data.features) ? data.features : [],
        intelligence: data.intelligence || undefined,
        createdAt: data.createdAt?.seconds ? data.createdAt.seconds * 1000 : data.createdAt || null,
        updatedAt: data.updatedAt?.seconds ? data.updatedAt.seconds * 1000 : data.updatedAt || null,
        // Product Intelligence Foundation upgrade — read through additive fields.
        brand: data.brand ?? undefined,
        productType: data.productType ?? undefined,
        priceINR: typeof data.priceINR === "number" ? data.priceINR : undefined,
        exchangeRate: typeof data.exchangeRate === "number" ? data.exchangeRate : undefined,
        warranty: data.warranty ?? undefined,
        specifications: data.specifications && typeof data.specifications === "object" ? data.specifications : undefined,
        gallery: Array.isArray(data.gallery) ? data.gallery : undefined,
      });
    });

    return products;
  } catch (error) {
    console.error("Error fetching products from Firestore:", error);
    return [];
  }
}

/**
 * Fetches a single product document by ID from the Firestore 'products' collection.
 */
export async function getProductById(id: string): Promise<FirestoreProduct | null> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    const data = docSnap.data();
    return {
      id: docSnap.id,
      name: data.name || "",
      description: data.description || "",
      price: typeof data.price === "number" ? data.price : Number(data.price) || 0,
      image: data.image || "",
      category: data.category || "",
      stock: typeof data.stock === "number" ? data.stock : Number(data.stock) || 0,
      features: Array.isArray(data.features) ? data.features : [],
      intelligence: data.intelligence || undefined,
      createdAt: data.createdAt?.seconds ? data.createdAt.seconds * 1000 : data.createdAt || null,
      updatedAt: data.updatedAt?.seconds ? data.updatedAt.seconds * 1000 : data.updatedAt || null,
      brand: data.brand ?? undefined,
      productType: data.productType ?? undefined,
      priceINR: typeof data.priceINR === "number" ? data.priceINR : undefined,
      exchangeRate: typeof data.exchangeRate === "number" ? data.exchangeRate : undefined,
      warranty: data.warranty ?? undefined,
      specifications: data.specifications && typeof data.specifications === "object" ? data.specifications : undefined,
      gallery: Array.isArray(data.gallery) ? data.gallery : undefined,
    };
  } catch (error) {
    console.error(`Error fetching product ${id} from Firestore:`, error);
    return null;
  }
}

/**
 * Creates a new product in the Firestore 'products' collection.
 * If customId is provided, uses setDoc, otherwise uses addDoc.
 */
export async function createProduct(
  productData: Omit<FirestoreProduct, "id">,
  customId?: string
): Promise<string> {
  try {
    const payload: Record<string, any> = {
      name: productData.name,
      description: productData.description || "",
      price: Number(productData.price) || 0,
      image: productData.image || "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80",
      category: productData.category || "General",
      stock: Number(productData.stock) || 0,
      features: Array.isArray(productData.features) ? productData.features : [],
      intelligence: productData.intelligence || null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (productData.productType) payload.productType = productData.productType;
    if (productData.brand) payload.brand = productData.brand;
    if (productData.specifications) payload.specifications = productData.specifications;
    if (productData.warranty) payload.warranty = productData.warranty;
    if (productData.gallery) payload.gallery = productData.gallery;
    if (productData.priceINR !== undefined) payload.priceINR = productData.priceINR;
    if (productData.exchangeRate !== undefined) payload.exchangeRate = productData.exchangeRate;

    if (customId) {
      const docRef = doc(db, PRODUCTS_COLLECTION, customId);
      await setDoc(docRef, payload, { merge: true });
      return customId;
    } else {
      const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), payload);
      return docRef.id;
    }
  } catch (error) {
    console.error("Error creating product in Firestore:", error);
    throw error;
  }
}

/**
 * Updates an existing product document in the Firestore 'products' collection.
 * Product ID remains unchanged.
 */
export async function updateProduct(
  productId: string,
  updates: Partial<Omit<FirestoreProduct, "id">>
): Promise<boolean> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    const updatePayload: Record<string, any> = {
      ...updates,
      updatedAt: serverTimestamp(),
    };

    if (updates.price !== undefined) updatePayload.price = Number(updates.price);
    if (updates.stock !== undefined) updatePayload.stock = Number(updates.stock);
    if (updates.intelligence !== undefined) updatePayload.intelligence = updates.intelligence;
    if (updates.productType !== undefined) updatePayload.productType = updates.productType;
    if (updates.brand !== undefined) updatePayload.brand = updates.brand;
    if (updates.specifications !== undefined) updatePayload.specifications = updates.specifications;
    if (updates.warranty !== undefined) updatePayload.warranty = updates.warranty;
    if (updates.gallery !== undefined) updatePayload.gallery = updates.gallery;
    if (updates.priceINR !== undefined) updatePayload.priceINR = updates.priceINR;
    if (updates.exchangeRate !== undefined) updatePayload.exchangeRate = updates.exchangeRate;

    await updateDoc(docRef, updatePayload);
    return true;
  } catch (error) {
    console.error(`Error updating product ${productId} in Firestore:`, error);
    throw error;
  }
}

/**
 * Updates only the stock quantity of a product document in Firestore.
 */
export async function updateStock(productId: string, stock: number): Promise<boolean> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await updateDoc(docRef, {
      stock: Math.max(0, Math.floor(stock)),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.error(`Error updating stock for product ${productId} in Firestore:`, error);
    throw error;
  }
}

/**
 * Deletes a product document from the Firestore 'products' collection.
 */
export async function deleteProduct(productId: string): Promise<boolean> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error(`Error deleting product ${productId} from Firestore:`, error);
    throw error;
  }
}
