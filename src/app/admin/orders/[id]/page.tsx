import Link from "next/link";
import AdminHeader from "@/components/admin/AdminHeader";
import OrderStatusUpdater from "@/components/admin/OrderStatusUpdater";
import { getOrderById } from "@/services/orders/orderService";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
        <AdminHeader />
        <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 text-2xl">
            🔍
          </div>
          <h1 className="text-2xl font-bold text-white">Order Not Found</h1>
          <p className="text-slate-400 text-sm max-w-md">
            The order document with ID &quot;{id}&quot; does not exist in the Firestore `orders` collection.
          </p>
          <Link
            href="/admin/orders"
            className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            ← Back to Admin Orders
          </Link>
        </main>
      </div>
    );
  }

  const isPaid = order.status === "paid";
  const formatDate = (val: string | number | undefined) => {
    if (!val) return "N/A";
    const dateObj = typeof val === "number" ? new Date(val) : new Date(val);
    return isNaN(dateObj.getTime()) ? String(val) : dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <AdminHeader />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Admin Orders
          </Link>
        </div>

        {/* Order Header Banner */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-3 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">
                Admin Portal • Order Management
              </span>
              <span
                className={`px-3 py-0.5 text-xs font-extrabold rounded-full uppercase tracking-wider ${
                  isPaid
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : order.status === "failed"
                    ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                    : order.status === "cancelled"
                    ? "bg-slate-800 text-slate-400 border border-slate-700"
                    : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                }`}
              >
                {order.status}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Order #{order.id}</h1>
            <p className="text-slate-400 text-sm mt-1">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>

          <div className="text-right bg-slate-900 border border-slate-800 px-5 py-3 rounded-2xl self-start sm:self-auto">
            <span className="text-xs text-slate-400 block">Total Revenue</span>
            <span className="text-3xl font-black text-indigo-400">${order.totalAmount}</span>
          </div>
        </section>

        {/* Status Update Control Component */}
        <OrderStatusUpdater orderId={order.id || id} initialStatus={order.status} />

        {/* Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Customer Details */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
            <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
              Customer Information
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Full Name</span>
                <span className="font-semibold text-white">{order.customer?.name || "N/A"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Email</span>
                <span className="font-semibold text-white">{order.customer?.email || "N/A"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400">Phone</span>
                <span className="font-semibold text-white">{order.customer?.phone || "N/A"}</span>
              </div>
              <div className="space-y-1 pt-1">
                <span className="text-slate-400 text-xs block">Shipping Address</span>
                <p className="text-white text-sm bg-slate-950 border border-slate-800 p-3 rounded-xl">
                  {order.customer?.address || "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Razorpay Transaction Details */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4 font-mono shadow-xl">
            <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3 font-sans">
              Razorpay Transaction Record
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400 font-sans">Razorpay Order ID</span>
                <span className="font-semibold text-indigo-300">{order.razorpayOrderId || "N/A"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400 font-sans">Razorpay Payment ID</span>
                <span className="font-semibold text-emerald-400">{order.razorpayPaymentId || "N/A"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400 font-sans">Currency</span>
                <span className="font-semibold text-white">{order.currency || "INR"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="text-slate-400 font-sans">Cart Identifier</span>
                <span className="font-semibold text-slate-300">{order.cartId}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-400 font-sans">Last Updated</span>
                <span className="font-semibold text-slate-300">{formatDate(order.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Itemized Order Breakdown */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
          <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
            Itemized Product Breakdown ({order.items.length} items)
          </h2>
          <div className="space-y-3">
            {order.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800 text-sm"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-white">{item.name || item.productId}</h3>
                  <span className="text-xs text-slate-400 block font-mono">Product ID: {item.productId}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 text-xs block">
                    {item.quantity} × ${item.price}
                  </span>
                  <span className="font-extrabold text-indigo-400 text-base">
                    ${item.price * item.quantity}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-4 flex justify-between items-baseline">
            <span className="text-sm font-bold text-white">Grand Total</span>
            <span className="text-2xl font-black text-indigo-400">${order.totalAmount}</span>
          </div>
        </div>
      </main>
    </div>
  );
}
