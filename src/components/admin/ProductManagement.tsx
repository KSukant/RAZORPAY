"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FirestoreProduct, IntelligenceLevel } from "@/types/product";
import {
  PRODUCT_TYPES,
  ProductTypeId,
  getProductTypeMeta,
} from "@/types/productType";
import {
  getSpecSchemaGrouped,
  SpecFieldDef,
} from "@/config/productSpecSchemas";
import {
  getProducts,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
} from "@/services/products/productService";
import { formatINR } from "@/services/products/currencyUtils";

interface ProductManagementProps {
  initialProducts: FirestoreProduct[];
}

export default function ProductManagement({ initialProducts }: ProductManagementProps) {
  const [products, setProducts] = useState<FirestoreProduct[]>(initialProducts);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Search & Category Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<FirestoreProduct | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<FirestoreProduct | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    price: string;
    category: string;
    image: string;
    stock: string;
    features: string;
    brand: string;
    warranty: string;
    productType: ProductTypeId;
    specifications: Record<string, string | number | boolean>;

    // Product Intelligence Fields
    intelligenceLevel: IntelligenceLevel;
    aiCapabilities: string;
    useCases: string;
    idealFor: string;
    strengths: string;
    limitations: string;
    tags: string;
    compatibility: string;
  }>({
    name: "",
    description: "",
    price: "",
    category: "Mobile Devices",
    image: "",
    stock: "10",
    features: "",
    brand: "",
    warranty: "",
    productType: "smartphone",
    specifications: {},

    intelligenceLevel: "basic",
    aiCapabilities: "",
    useCases: "",
    idealFor: "",
    strengths: "",
    limitations: "",
    tags: "",
    compatibility: "",
  });

  const [formError, setFormError] = useState<string | null>(null);

  // Refresh Products List from Firestore
  const reloadProducts = async () => {
    setIsRefreshing(true);
    try {
      const updatedList = await getProducts();
      setProducts(updatedList);
    } catch (err) {
      console.error("Error reloading products:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const showAlert = (type: "success" | "error", text: string) => {
    setAlertMessage({ type, text });
    setTimeout(() => setAlertMessage(null), 4000);
  };

  // Open Add Product Modal
  const openAddModal = () => {
    const defaultType: ProductTypeId = "smartphone";
    const meta = getProductTypeMeta(defaultType);
    setFormData({
      name: "",
      description: "",
      price: "",
      category: meta.category,
      image: "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80",
      stock: "10",
      features: "",
      brand: "",
      warranty: "",
      productType: defaultType,
      specifications: {},
      intelligenceLevel: "basic",
      aiCapabilities: "",
      useCases: "",
      idealFor: "",
      strengths: "",
      limitations: "",
      tags: "",
      compatibility: "",
    });
    setFormError(null);
    setIsAddModalOpen(true);
  };

  // Open Edit Product Modal
  const openEditModal = (product: FirestoreProduct) => {
    setEditingProduct(product);
    const intel = product.intelligence;
    const type: ProductTypeId = product.productType || "other";
    const meta = getProductTypeMeta(type);

    setFormData({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      category: product.category || meta.category,
      image: product.image || "",
      stock: String(product.stock),
      features: product.features ? product.features.join(", ") : "",
      brand: product.brand || "",
      warranty: product.warranty || "",
      productType: type,
      specifications: product.specifications ? { ...product.specifications } : {},

      intelligenceLevel: intel?.intelligenceLevel || "basic",
      aiCapabilities: intel?.aiCapabilities ? intel.aiCapabilities.join(", ") : "",
      useCases: intel?.useCases ? intel.useCases.join(", ") : "",
      idealFor: intel?.idealFor ? intel.idealFor.join(", ") : "",
      strengths: intel?.strengths ? intel.strengths.join(", ") : "",
      limitations: intel?.limitations ? intel.limitations.join(", ") : "",
      tags: intel?.tags ? intel.tags.join(", ") : "",
      compatibility: intel?.compatibility ? intel.compatibility.join(", ") : "",
    });
    setFormError(null);
  };

  // Switch product type & auto-sync category
  const handleProductTypeChange = (newType: ProductTypeId) => {
    const meta = getProductTypeMeta(newType);
    setFormData((prev) => ({
      ...prev,
      productType: newType,
      category: meta.category,
    }));
  };

  // Update specific feature specification
  const handleSpecChange = (key: string, value: string | number | boolean) => {
    setFormData((prev) => ({
      ...prev,
      specifications: {
        ...prev.specifications,
        [key]: value,
      },
    }));
  };

  // Helper to parse comma-separated string inputs
  const parseList = (str: string) =>
    str
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

  // Handle Form Submit (Add or Edit)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim()) {
      setFormError("Product name cannot be empty.");
      return;
    }

    const priceNum = parseFloat(formData.price);
    if (isNaN(priceNum) || priceNum < 0) {
      setFormError("Price must be a valid non-negative number.");
      return;
    }

    const stockNum = parseInt(formData.stock, 10);
    if (isNaN(stockNum) || stockNum < 0) {
      setFormError("Stock must be a valid non-negative integer.");
      return;
    }

    if (!formData.category.trim()) {
      setFormError("Category cannot be empty.");
      return;
    }

    setIsMutating(true);

    try {
      const featuresArray = parseList(formData.features);

      const intelligenceData = {
        intelligenceLevel: formData.intelligenceLevel,
        aiCapabilities: parseList(formData.aiCapabilities),
        useCases: parseList(formData.useCases),
        idealFor: parseList(formData.idealFor),
        strengths: parseList(formData.strengths),
        limitations: parseList(formData.limitations),
        tags: parseList(formData.tags),
        compatibility: parseList(formData.compatibility),
      };

      const cleanedSpecs: Record<string, string | number | boolean> = {};
      Object.entries(formData.specifications).forEach(([k, v]) => {
        if (v !== "" && v !== undefined && v !== null) {
          cleanedSpecs[k] = v;
        }
      });

      if (editingProduct) {
        await updateProduct(editingProduct.id, {
          name: formData.name.trim(),
          description: formData.description.trim(),
          price: priceNum,
          category: formData.category.trim(),
          image: formData.image.trim(),
          stock: stockNum,
          features: featuresArray,
          brand: formData.brand.trim() || undefined,
          warranty: formData.warranty.trim() || undefined,
          productType: formData.productType,
          specifications: cleanedSpecs,
          intelligence: intelligenceData,
        });

        showAlert("success", `Product "${formData.name.trim()}" updated successfully.`);
        setEditingProduct(null);
      } else {
        await createProduct({
          name: formData.name.trim(),
          description: formData.description.trim(),
          price: priceNum,
          category: formData.category.trim(),
          image: formData.image.trim() || "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=600&auto=format&fit=crop&q=80",
          stock: stockNum,
          features: featuresArray,
          brand: formData.brand.trim() || undefined,
          warranty: formData.warranty.trim() || undefined,
          productType: formData.productType,
          specifications: cleanedSpecs,
          intelligence: intelligenceData,
        });

        showAlert("success", `Product "${formData.name.trim()}" created successfully in Firestore.`);
        setIsAddModalOpen(false);
      }

      await reloadProducts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred persisting product.";
      setFormError(`Firestore Error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  // Inline Stock Quantity Adjustment
  const handleStockChange = async (product: FirestoreProduct, delta: number) => {
    const newStock = Math.max(0, product.stock + delta);
    if (newStock === product.stock) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
    );

    try {
      await updateStock(product.id, newStock);
      showAlert("success", `Stock for "${product.name}" updated to ${newStock}.`);
    } catch (err) {
      showAlert("error", `Failed to update stock for ${product.name}.`);
      await reloadProducts();
    }
  };

  // Confirm Product Deletion
  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;

    setIsMutating(true);
    try {
      await deleteProduct(deletingProduct.id);
      showAlert("success", `Product "${deletingProduct.name}" (${deletingProduct.id}) deleted successfully.`);
      setDeletingProduct(null);
      await reloadProducts();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete product.";
      showAlert("error", `Delete Error: ${msg}`);
    } finally {
      setIsMutating(false);
    }
  };

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.productType && p.productType.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const specGroups = getSpecSchemaGrouped(formData.productType);

  return (
    <div className="space-y-6 font-sans text-slate-900 bg-slate-100 min-h-screen p-4 sm:p-6 rounded-2xl">
      {/* Alert Notification Toast */}
      {alertMessage && (
        <div
          className={`p-4 rounded-xl text-sm font-bold flex items-center justify-between shadow-md transition-all ${
            alertMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
              : "bg-rose-50 text-rose-800 border border-rose-200"
          }`}
        >
          <span>{alertMessage.type === "success" ? "✓" : "⚠️"} {alertMessage.text}</span>
          <button
            onClick={() => setAlertMessage(null)}
            className="text-xs opacity-70 hover:opacity-100 font-bold ml-4"
          >
            ✕
          </button>
        </div>
      )}

      {/* Control Bar: Add Product CTA + Search + Category Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          {/* Search */}
          <input
            type="text"
            placeholder="Search products by name, ID, type or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-600 w-full sm:w-80 font-medium"
          />

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 rounded-lg bg-slate-50 border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-blue-600 font-medium"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Add Product CTA */}
        <button
          type="button"
          onClick={openAddModal}
          disabled={isMutating}
          className="px-5 py-2.5 text-sm font-black rounded-lg bg-[#2874f0] hover:bg-blue-700 disabled:opacity-50 text-white transition-all shadow-sm flex items-center justify-center space-x-2 self-start sm:self-auto"
        >
          <span>+ Add Product</span>
        </button>
      </div>

      {/* Products Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Admin Product Catalog ({filteredProducts.length})
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Supporting 20 Product Types & feature specification schemas
            </p>
          </div>
          {isRefreshing && (
            <span className="text-xs text-blue-600 animate-pulse font-mono font-bold">
              Syncing Firestore...
            </span>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <p className="text-slate-500 text-sm">No products match your current search/filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase tracking-wider">
                  <th className="pb-3 font-bold">Product</th>
                  <th className="pb-3 font-bold">Type & Category</th>
                  <th className="pb-3 font-bold">INR Price</th>
                  <th className="pb-3 font-bold">AI Level</th>
                  <th className="pb-3 font-bold">Features / Specs</th>
                  <th className="pb-3 font-bold">Stock Quantity</th>
                  <th className="pb-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProducts.map((product) => {
                  const stock = product.stock;
                  const inr = product.priceINR || Math.round(product.price * 87.5);
                  const intelLevel = product.intelligence?.intelligenceLevel || "basic";
                  const pTypeMeta = product.productType ? getProductTypeMeta(product.productType) : null;
                  const specsCount = product.specifications ? Object.keys(product.specifications).length : 0;

                  return (
                    <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 p-1">
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block line-clamp-1">{product.name}</span>
                            <span className="text-[11px] font-mono text-slate-500">{product.brand ? `${product.brand} • ` : ""}{product.id}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 pr-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-blue-50 text-blue-800 border border-blue-200">
                            {pTypeMeta ? pTypeMeta.label : product.productType || "Other"}
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{product.category}</span>
                        </div>
                      </td>

                      <td className="py-3 font-black text-slate-900 pr-4">
                        {formatINR(inr)}
                      </td>

                      <td className="py-3 pr-4">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${
                            intelLevel === "premium"
                              ? "bg-rose-100 text-rose-800 border border-rose-200"
                              : intelLevel === "advanced"
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                          }`}
                        >
                          {intelLevel}
                        </span>
                      </td>

                      <td className="py-3 pr-4">
                        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {specsCount} Spec Field{specsCount === 1 ? "" : "s"}
                        </span>
                      </td>

                      <td className="py-3 pr-4">
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => handleStockChange(product, -1)}
                            disabled={isMutating || stock === 0}
                            className="w-7 h-7 rounded bg-slate-200 hover:bg-slate-300 disabled:opacity-30 text-slate-800 font-bold flex items-center justify-center text-xs transition-colors"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold text-slate-900 w-8 text-center">{stock}</span>
                          <button
                            type="button"
                            onClick={() => handleStockChange(product, 1)}
                            disabled={isMutating}
                            className="w-7 h-7 rounded bg-slate-200 hover:bg-slate-300 disabled:opacity-30 text-slate-800 font-bold flex items-center justify-center text-xs transition-colors"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td className="py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          disabled={isMutating}
                          className="px-3 py-1.5 text-xs font-bold rounded bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-colors"
                        >
                          Edit Features & Spec
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProduct(product)}
                          disabled={isMutating}
                          className="px-3 py-1.5 text-xs font-bold rounded bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {(isAddModalOpen || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  {editingProduct ? `Edit Product (${editingProduct.id})` : "Add New Product"}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Assign one of the 20 Product Types to load tailored feature specification fields
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs font-medium">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-6">
              {/* SECTION 1: Product Type Selector */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
                <label htmlFor="productType" className="text-xs font-bold uppercase tracking-wider text-blue-900 block">
                  1. Select Product Type (20 Types Available) <span className="text-rose-600">*</span>
                </label>
                <select
                  id="productType"
                  value={formData.productType}
                  onChange={(e) => handleProductTypeChange(e.target.value as ProductTypeId)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm font-extrabold focus:outline-none focus:border-blue-600"
                >
                  {PRODUCT_TYPES.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.label} ({pt.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* SECTION 2: Basic Fields */}
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block border-b border-slate-200 pb-1">
                  2. Core Product Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2">
                    <label htmlFor="name" className="text-xs font-bold text-slate-700 block">
                      Product Name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      placeholder="e.g. iPhone 16 Pro, Galaxy Watch Ultra, Sony WH-1000XM5"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="brand" className="text-xs font-bold text-slate-700 block">
                      Brand / Manufacturer
                    </label>
                    <input
                      id="brand"
                      type="text"
                      placeholder="e.g. Apple, Samsung, Sony, Logitech"
                      value={formData.brand}
                      onChange={(e) => setFormData((prev) => ({ ...prev, brand: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="category" className="text-xs font-bold text-slate-700 block">
                      Category <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="category"
                      type="text"
                      required
                      value={formData.category}
                      onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="price" className="text-xs font-bold text-slate-700 block">
                      Base Price ($ USD) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="stock" className="text-xs font-bold text-slate-700 block">
                      Stock Quantity <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="stock"
                      type="number"
                      min="0"
                      required
                      value={formData.stock}
                      onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold"
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label htmlFor="image" className="text-xs font-bold text-slate-700 block">
                      Product Image URL
                    </label>
                    <input
                      id="image"
                      type="text"
                      placeholder="https://..."
                      value={formData.image}
                      onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: Dynamic Type-Specific Features & Specifications */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
                      3. Technical Features & Specifications ({getProductTypeMeta(formData.productType).label})
                    </span>
                  </div>
                </div>

                {Object.keys(specGroups).length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 bg-slate-50 rounded-xl border border-slate-200">
                    No custom schema fields registered for this product type.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(specGroups).map(([groupName, fields]) => (
                      <div key={groupName} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 border-b border-slate-200 pb-1">
                          {groupName} Specs
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {fields.map((field: SpecFieldDef) => {
                            const val = formData.specifications[field.key];

                            if (field.type === "boolean") {
                              const isChecked = Boolean(val);
                              return (
                                <div key={field.key} className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200">
                                  <label htmlFor={`spec-${field.key}`} className="text-xs font-semibold text-slate-800 cursor-pointer">
                                    {field.label}
                                  </label>
                                  <button
                                    id={`spec-${field.key}`}
                                    type="button"
                                    onClick={() => handleSpecChange(field.key, !isChecked)}
                                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                      isChecked
                                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                        : "bg-slate-100 text-slate-600 border border-slate-300"
                                    }`}
                                  >
                                    {isChecked ? "✓ Yes" : "✕ No"}
                                  </button>
                                </div>
                              );
                            }

                            if (field.type === "select" && field.options) {
                              return (
                                <div key={field.key} className="space-y-1">
                                  <label htmlFor={`spec-${field.key}`} className="text-xs font-semibold text-slate-700 block">
                                    {field.label}
                                  </label>
                                  <select
                                    id={`spec-${field.key}`}
                                    value={String(val ?? "")}
                                    onChange={(e) => handleSpecChange(field.key, e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-semibold"
                                  >
                                    <option value="">Select {field.label}...</option>
                                    {field.options.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              );
                            }

                            return (
                              <div key={field.key} className="space-y-1">
                                <label htmlFor={`spec-${field.key}`} className="text-xs font-semibold text-slate-700 block">
                                  {field.label}
                                </label>
                                <input
                                  id={`spec-${field.key}`}
                                  type="text"
                                  placeholder={`Enter ${field.label.toLowerCase()}`}
                                  value={String(val ?? "")}
                                  onChange={(e) => handleSpecChange(field.key, e.target.value)}
                                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs font-semibold"
                                />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-slate-200 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMutating}
                  className="px-6 py-2 text-sm font-black rounded-xl bg-[#2874f0] hover:bg-blue-700 text-white transition-colors shadow-sm"
                >
                  {isMutating ? "Saving..." : editingProduct ? "Save Product & Specs" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 space-y-6 shadow-2xl text-center text-slate-900">
            <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center text-2xl mx-auto">
              ⚠️
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900">Delete Product Confirmation</h3>
              <p className="text-slate-600 text-sm">
                Are you sure you want to delete <span className="font-bold text-slate-900">&quot;{deletingProduct.name}&quot;</span> (ID: <span className="font-mono text-blue-700">{deletingProduct.id}</span>)?
              </p>
            </div>

            <div className="flex items-center justify-center space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                disabled={isMutating}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isMutating}
                className="px-5 py-2.5 text-xs font-black rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors shadow-sm"
              >
                {isMutating ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
