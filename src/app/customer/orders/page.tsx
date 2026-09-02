import Link from "next/link";
import CustomerHeader from "@/components/customer/CustomerHeader";
import { getOrders } from "@/services/orders/orderService";
import { FirestoreOrder } from "@/types/order";
import { formatINR } from "@/services/products/currencyUtils";

export default async function CustomerOrdersPage() {
  let orders: FirestoreOrder[] = [];
  let fetchError: string | null = null;

  try {
    orders = await getOrders();
  } catch (err: unknown) {
    fetchError = err instanceof Error ? err.message : "Failed to load orders from Firestore";
  }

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
      <CustomerHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* Page Header */}
        <section className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded bg-blue-100 text-blue-800 border border-blue-200 uppercase">
                Order History
              </span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-1">My Placed Orders</h1>
            <p className="text-slate-500 text-xs font-medium">
              View and track all verified order records stored in Firestore.
            </p>
          </div>
          <div className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-lg self-start sm:self-auto">
            Total Orders: <strong className="text-slate-900">{orders.length}</strong>
          </div>
        </section>

        {/* Error Alert */}
        {fetchError && (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs font-medium">
            ⚠️ {fetchError}
          </div>
        )}

        {/* Empty Orders View */}
        {orders.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm min-h-[380px]">
            <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-4xl text-slate-500 shadow-inner">
              📦
            </div>
            <h2 className="text-xl font-black text-slate-900">No Orders Found</h2>
            <p className="text-slate-500 text-xs max-w-md">
              You haven&apos;t placed any verified orders yet. Explore our hardware catalog to place your first order.
            </p>
            <Link
              href="/customer/products"
              className="px-6 py-3 text-xs font-black rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-sm mt-2"
            >
              Browse Hardware Catalog →
            </Link>
          </section>
        ) : (
          /* Orders List */
          <div className="space-y-4">
            {orders.map((order) => {
              const isPaid = order.status === "paid";
              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 transition-all hover:shadow-md shadow-sm"
                >
                  {/* Order Header Info */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-3">
                        <span className="text-xs text-slate-500 font-mono">Order #{order.id}</span>
                        <span
                          className={`px-3 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : "bg-amber-100 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Amount</span>
                      <span className="text-2xl font-black text-slate-900">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Items Summary & Payment Info */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    {/* Items List */}
                    <div className="md:col-span-2 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                        Purchased Items ({order.items.length})
                      </h3>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 p-3 rounded-lg"
                          >
                            <span className="font-bold text-slate-900">
                              {item.name || item.productId}
                            </span>
                            <div className="flex items-center space-x-4">
                              <span className="text-slate-500 font-medium">
                                {item.quantity} × {formatINR(item.price)}
                              </span>
                              <span className="font-extrabold text-slate-900">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Transaction Details Card */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs font-mono">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-sans mb-1">
                        Transaction Details
                      </h3>
                      {order.razorpayOrderId && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Razorpay Order:</span>
                          <span className="text-slate-800 truncate max-w-[140px] font-bold">{order.razorpayOrderId}</span>
                        </div>
                      )}
                      {order.razorpayPaymentId && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Payment ID:</span>
                          <span className="text-emerald-700 truncate max-w-[140px] font-bold">{order.razorpayPaymentId}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-1 border-t border-slate-200">
                        <span className="text-slate-500">Customer:</span>
                        <span className="text-slate-900 font-sans font-bold">{order.customer?.name}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
