import AdminHeader from "@/components/admin/AdminHeader";
import ProductManagement from "@/components/admin/ProductManagement";
import { getProducts } from "@/services/products/productService";
import { FirestoreProduct } from "@/types/product";

export default async function AdminProductsPage() {
  let products: FirestoreProduct[] = [];
  let fetchError: string | null = null;

  try {
    products = await getProducts();
  } catch (err: unknown) {
    fetchError = err instanceof Error ? err.message : "Failed to load products from Firestore";
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <AdminHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Page Banner */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">
              Admin Portal • Full Product CRUD Management
            </span>
            <h1 className="text-3xl font-extrabold text-white mt-1">Firestore Catalog Products</h1>
            <p className="text-slate-400 text-sm mt-1">
              Add, edit, delete, and manage inventory stock in real time across your store.
            </p>
          </div>
        </section>

        {/* Error Alert */}
        {fetchError && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-4 rounded-xl text-sm">
            ⚠️ {fetchError}
          </div>
        )}

        {/* Interactive Product Management View */}
        <ProductManagement initialProducts={products} />
      </main>
    </div>
  );
}
