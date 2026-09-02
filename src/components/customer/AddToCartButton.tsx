"use client";

import React, { useState } from "react";
import { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";

interface AddToCartButtonProps {
  product: Product;
  fullWidth?: boolean;
}

export default function AddToCartButton({ product, fullWidth = true }: AddToCartButtonProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const isOutOfStock = product.stock === 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={isOutOfStock}
      className={`${
        fullWidth ? "w-full" : ""
      } py-4 px-6 text-base font-bold rounded-xl ${
        added
          ? "bg-emerald-600 hover:bg-emerald-500 text-white"
          : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20"
      } disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-all duration-200 shadow-xl active:scale-[0.99] flex items-center justify-center space-x-2`}
    >
      <span>{added ? "✓" : "🛒"}</span>
      <span>{isOutOfStock ? "Out of Stock" : added ? "Added to Cart!" : "Add to Cart"}</span>
    </button>
  );
}
