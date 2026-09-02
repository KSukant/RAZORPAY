"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FirestoreOrder, OrderStatus } from "@/types/order";
import { getAllOrders } from "@/services/orders/orderService";
import { formatINR } from "@/services/products/currencyUtils";

interface OrderManagementProps {
  initialOrders: FirestoreOrder[];
}

export default function OrderManagement({ initialOrders }: OrderManagementProps) {
  const [orders, setOrders] = useState<FirestoreOrder[]>(initialOrders);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<"All" | OrderStatus>("All");

  const refreshOrders = async () => {
    setIsRefreshing(true);
    try {
      const updatedList = await getAllOrders();
      setOrders(updatedList);
    } catch (err) {
      console.error("Error refreshing orders:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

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

  const counts = {
    All: orders.length,
    pending: orders.filter((o) => o.status === "pending").length,
    paid: orders.filter((o) => o.status === "paid").length,
    failed: orders.filter((o) => o.status === "failed").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  const filteredOrders = orders.filter((order) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      (order.id && order.id.toLowerCase().includes(term)) ||
      (order.customer?.name && order.customer.name.toLowerCase().includes(term)) ||
      (order.customer?.email && order.customer.email.toLowerCase().includes(term)) ||
      (order.razorpayPaymentId && order.razorpayPaymentId.toLowerCase().includes(term)) ||
      (order.razorpayOrderId && order.razorpayOrderId.toLowerCase().includes(term));

    const matchesStatus = selectedStatus === "All" || order.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 font-sans text-slate-900">
      {/* Control Bar: Search & Status Filter Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
        {/* Search Field */}
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search by Order ID, Name, Email, Payment ID or Razorpay Order ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-xs font-semibold focus:outline-none focus:border-blue-600"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(["All", "pending", "paid", "failed", "cancelled"] as const).map((statusKey) => {
            const isActive = selectedStatus === statusKey;
            const count = counts[statusKey];

            return (
              <button
                key={statusKey}
                type="button"
                onClick={() => setSelectedStatus(statusKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center space-x-1.5 ${
                  isActive
                    ? "bg-[#2874f0] text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300"
                }`}
              >
                <span className="capitalize">{statusKey}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-800"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={refreshOrders}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors ml-1"
            title="Refresh Orders from Firestore"
          >
            {isRefreshing ? "↻ Syncing..." : "↻ Refresh"}
          </button>
        </div>
      </div>

      {/* Orders Table Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-lg font-black text-slate-900">
            Orders Catalog ({filteredOrders.length})
          </h2>
          {selectedStatus !== "All" && (
            <span className="text-xs text-blue-700 font-bold">
              Filter Active: <span className="uppercase">{selectedStatus}</span>
            </span>
          )}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 text-2xl mx-auto">
              🔍
            </div>
            <p className="text-slate-500 text-xs font-medium">
              No orders matched your search or status filter criteria.
            </p>
            {(searchTerm || selectedStatus !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStatus("All");
                }}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Clear Search & Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-bold">Order ID</th>
                  <th className="pb-3 font-bold">Customer Details</th>
                  <th className="pb-3 font-bold">Date</th>
                  <th className="pb-3 font-bold">Items</th>
                  <th className="pb-3 font-bold">Total Amount</th>
                  <th className="pb-3 font-bold">Status</th>
                  <th className="pb-3 font-bold">Payment ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredOrders.map((order) => {
                  const itemCount = Array.isArray(order.items)
                    ? order.items.reduce((sum, item) => sum + item.quantity, 0)
                    : 0;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 font-mono text-xs text-slate-700 pr-3 font-bold">
                        {order.id}
                      </td>

                      <td className="py-4 pr-3">
                        <span className="font-bold text-slate-900 block">{order.customer?.name || "Guest"}</span>
                        <span className="text-xs text-slate-500 block">{order.customer?.email}</span>
                      </td>

                      <td className="py-4 text-xs text-slate-500 pr-3 whitespace-nowrap font-medium">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="py-4 text-xs text-slate-800 font-bold pr-3">
                        {itemCount} item(s)
                      </td>

                      <td className="py-4 font-black text-slate-900 pr-3">
                        {formatINR(order.totalAmount)}
                      </td>

                      <td className="py-4 pr-3">
                        <span
                          className={`px-3 py-1 text-[10px] font-black rounded uppercase tracking-wider ${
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

                      <td className="py-4 font-mono text-xs text-emerald-700 pr-3 font-bold">
                        {order.razorpayPaymentId || "N/A"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
