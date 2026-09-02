import ProductCatalogView from "@/components/customer/ProductCatalogView";
import { PRODUCTS } from "@/data/products";
import { getProducts } from "@/services/products/productService";
import { FirestoreProduct } from "@/types/product";

export default async function CustomerProductsPage() {
  let products: FirestoreProduct[] = [];

  try {
    const firestoreProducts = await getProducts();
    if (firestoreProducts && firestoreProducts.length > 0) {
      products = firestoreProducts;
    } else {
      products = PRODUCTS;
    }
  } catch (err) {
    console.error("Failed to load products from Firestore, using fallback:", err);
    products = PRODUCTS;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans">
      <ProductCatalogView products={products} />
    </div>
  );
}
