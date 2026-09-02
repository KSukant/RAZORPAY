"use client";

import React, { useState } from "react";
import { OrderStatus } from "@/types/order";
import { updateOrderStatus } from "@/services/orders/orderService";

interface OrderStatusUpdaterProps {
  orderId: string;
  initialStatus: OrderStatus;
}

export default function OrderStatusUpdater({
  orderId,
  initialStatus,
}: OrderStatusUpdaterProps) {
  const [currentStatus, setCurrentStatus] = useState<OrderStatus>(initialStatus);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(initialStatus);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleConfirmUpdate = async () => {
    setShowConfirmModal(false);
    setIsUpdating(true);
    setMessage(null);

    try {
      const success = await updateOrderStatus(orderId, selectedStatus);

      if (success) {
        setCurrentStatus(selectedStatus);
        setMessage(`Order status updated to "${selectedStatus}" in Firestore.`);
      } else {
        throw new Error("Firestore update failed.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update order status.";
      setMessage(`Error: ${msg}`);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4 shadow-xl">
      <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-3">
        Admin Controls • Update Order Status
      </h2>

      {message && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold ${
            message.startsWith("Error")
              ? "bg-rose-500/10 border border-rose-500/30 text-rose-300"
              : "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
          }`}
        >
          {message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 space-y-1">
          <label htmlFor="order-status" className="text-xs font-semibold text-slate-300 block">
            Select New Status
          </label>
          <select
            id="order-status"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-rose-500 text-sm transition-colors capitalize"
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowConfirmModal(true)}
          disabled={isUpdating || selectedStatus === currentStatus}
          className="sm:self-end px-6 py-2.5 text-sm font-bold rounded-xl bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition-colors shadow-lg shadow-rose-600/20"
        >
          {isUpdating ? "Updating Firestore..." : "Save Status Change"}
        </button>
      </div>

      {/* Status Update Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-6 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 flex items-center justify-center text-2xl mx-auto">
              ⚙️
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-white">Confirm Order Status Change</h3>
              <p className="text-slate-300 text-sm">
                Are you sure you want to change the status of order <span className="font-mono font-bold text-indigo-300">#{orderId}</span> from <span className="font-bold uppercase text-amber-400">&quot;{currentStatus}&quot;</span> to <span className="font-bold uppercase text-emerald-400">&quot;{selectedStatus}&quot;</span>?
              </p>
              <p className="text-xs text-slate-400">
                This change will be immediately saved to the Firestore `orders` document.
              </p>
            </div>

            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmUpdate}
                className="px-5 py-2.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-colors shadow-lg shadow-rose-600/20"
              >
                Confirm & Update Firestore
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
