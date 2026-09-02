import AdminHeader from "@/components/admin/AdminHeader";
import OrderManagement from "@/components/admin/OrderManagement";
import { getAllOrders } from "@/services/orders/orderService";
import { FirestoreOrder } from "@/types/order";

export default async function AdminOrdersPage() {
  let orders: FirestoreOrder[] = [];
  let fetchError: string | null = null;

  try {
    orders = await getAllOrders();
  } catch (err: unknown) {
    fetchError = err instanceof Error ? err.message : "Failed to load orders from Firestore";
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col font-sans">
      {/* Header */}
      <AdminHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Page Banner */}
        <section className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Admin Portal • Full Order Management
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Customer Orders Management</h1>
            <p className="text-slate-500 text-xs font-medium">
              Inspect, update, and manage customer order records stored in Firestore.
            </p>
          </div>
        </section>

        {/* Error Alert */}
        {fetchError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs font-medium">
            ⚠️ {fetchError}
          </div>
        )}

        {/* Interactive Order Management Table */}
        <OrderManagement initialOrders={orders} />
      </main>
    </div>
  );
}
