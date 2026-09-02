import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { PRODUCTS } from "@/data/products";

/**
 * Idempotent seed function to populate / update Firestore 'products' collection
 * with the exact 6 products including structured intelligence data.
 */
export async function seedProductsToFirestore() {
  console.log("Starting Firestore products collection seed with product intelligence...");
  const seededIds: string[] = [];

  for (const product of PRODUCTS) {
    const docRef = doc(db, "products", product.id);
    await setDoc(
      docRef,
      {
        id: product.id,
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price,
        image: product.image,
        features: product.features,
        stock: product.stock,
        intelligence: product.intelligence || null,
        // Product Intelligence Foundation upgrade — additive fields.
        // NOTE: these use `?? null` (not omission) because Firestore's
        // `setDoc(..., { merge: true })` leaves a field alone if it's
        // simply absent from the write payload, which would have
        // silently kept stale/undefined data on re-seed.
        brand: product.brand ?? null,
        productType: product.productType ?? null,
        priceINR: product.priceINR ?? null,
        exchangeRate: product.exchangeRate ?? null,
        warranty: product.warranty ?? null,
        specifications: product.specifications ?? null,
        gallery: product.gallery ?? null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    seededIds.push(product.id);
    console.log(`✓ Seeded product intelligence: ${product.id} (${product.name})`);
  }

  console.log(`\nSuccessfully seeded ${seededIds.length} products to Firestore.`);
  return seededIds;
}
