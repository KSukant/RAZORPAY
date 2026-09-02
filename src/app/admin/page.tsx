import Link from "next/link";
import AdminHeader from "@/components/admin/AdminHeader";
import { getProducts } from "@/services/products/productService";
import { getAllOrders } from "@/services/orders/orderService";
import { FirestoreProduct } from "@/types/product";
import { FirestoreOrder } from "@/types/order";
import { formatINR } from "@/services/products/currencyUtils";

export default async function AdminDashboardPage() {
  let products: FirestoreProduct[] = [];
  let orders: FirestoreOrder[] = [];
  let fetchError: string | null = null;

  try {
    const [productsData, ordersData] = await Promise.all([
      getProducts(),
      getAllOrders(),
    ]);
    products = productsData;
    orders = ordersData;
  } catch (err: unknown) {
    fetchError = err instanceof Error ? err.message : "Failed to load dashboard metrics from Firestore";
  }

  // Dashboard Stats Calculations
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const paidOrders = orders.filter((o) => o.status === "paid");
  const pendingOrders = orders.filter((o) => o.status === "pending");
  const failedOrders = orders.filter((o) => o.status === "failed");
  const cancelledOrders = orders.filter((o) => o.status === "cancelled");

  const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const formatDate = (val: string | number | undefined) => {
    if (!val) return "N/A";
    const dateObj = typeof val === "number" ? new Date(val) : new Date(val);
    return isNaN(dateObj.getTime()) ? String(val) : dateObj.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
              Admin Portal • Performance Dashboard
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-1">Store Operations & Metrics</h1>
            <p className="text-slate-500 text-xs font-medium">
              Real-time metrics sourced from Firestore products and orders collections.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href="/admin/products"
              className="text-xs font-bold text-slate-800 bg-slate-100 border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-200 transition-colors"
            >
              Manage Products ({totalProducts})
            </Link>
            <Link
              href="/admin/orders"
              className="text-xs font-black text-white bg-[#2874f0] hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-sm"
            >
              Manage Orders ({totalOrders})
            </Link>
          </div>
        </section>

        {/* Error Alert */}
        {fetchError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs font-medium">
            ⚠️ {fetchError}
          </div>
        )}

        {/* Live Metric Cards Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Sales Revenue */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Total Revenue
              </span>
              <span className="text-xl">💰</span>
            </div>
            <p className="text-2xl font-black text-slate-900">{formatINR(totalRevenue)}</p>
            <p className="text-[11px] text-emerald-700 font-bold">From {paidOrders.length} paid order(s)</p>
          </div>

          {/* Total Orders */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                Total Orders
              </span>
              <span className="text-xl">🛍️</span>
            </div>
            <p className="text-2xl font-black text-slate-900">{totalOrders}</p>
            <p className="text-[11px] text-blue-700 font-bold">Recorded in Firestore</p>
          </div>

          {/* Total Products */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Total Products
              </span>
              <span className="text-xl">📦</span>
            </div>
            <p className="text-2xl font-black text-slate-900">{totalProducts}</p>
            <p className="text-[11px] text-slate-500 font-medium">In catalog</p>
          </div>

          {/* Paid Orders */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                Paid Orders
              </span>
              <span className="text-xl">✓</span>
            </div>
            <p className="text-2xl font-black text-slate-900">{paidOrders.length}</p>
            <p className="text-[11px] text-slate-500 font-medium">Verified payments</p>
          </div>
        </section>

        {/* Secondary Status Counts Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 flex items-center justify-between shadow-sm">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">Pending Orders</span>
            <span className="text-2xl font-black text-slate-900">{pendingOrders.length}</span>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 flex items-center justify-between shadow-sm">
            <span className="text-xs font-bold text-rose-800 uppercase tracking-wider">Failed Orders</span>
            <span className="text-2xl font-black text-slate-900">{failedOrders.length}</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between shadow-sm">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cancelled Orders</span>
            <span className="text-2xl font-black text-slate-900">{cancelledOrders.length}</span>
          </div>
        </section>

        {/* Recent Orders Overview */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-black text-slate-900">Recent Customer Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#2874f0] hover:underline"
            >
              View All Orders ({totalOrders}) →
            </Link>
          </div>

          {orders.length === 0 ? (
            <p className="text-slate-500 text-xs py-4 text-center">
              No orders have been recorded in Firestore yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                    <th className="pb-3 font-bold">Order ID</th>
                    <th className="pb-3 font-bold">Date</th>
                    <th className="pb-3 font-bold">Customer</th>
                    <th className="pb-3 font-bold">Status</th>
                    <th className="pb-3 font-bold">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {orders.slice(0, 5).map((order) => {
                    return (
                      <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 font-mono text-xs text-slate-700 font-bold">{order.id}</td>
                        <td className="py-3 text-xs text-slate-500 font-medium">{formatDate(order.createdAt)}</td>
                        <td className="py-3 text-slate-900 font-bold">{order.customer?.name || "Guest"}</td>
                        <td className="py-3">
                          <span
                            className={`px-2.5 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${
                              order.status === "paid"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                : order.status === "failed"
                                ? "bg-rose-100 text-rose-800 border border-rose-200"
                                : order.status === "cancelled"
                                ? "bg-slate-100 text-slate-600 border border-slate-300"
                                : "bg-amber-100 text-amber-800 border border-amber-200"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 font-black text-slate-900">{formatINR(order.totalAmount)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
