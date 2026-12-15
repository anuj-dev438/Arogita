
import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  ListFilter,
  ChevronDown,
  Plus,
  X,
  Edit2,
  Archive,
  Power,
  Package,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { productFilterTabs } from "../../Data/productsData";

import {
  getProducts,
  getProductDetails,
  updateProduct,
  updateProductStatus,
  addProductVariant,
  updateProductVariant,
} from "../../services/productService";

const LOW_STOCK_THRESHOLD = 5;

const unwrap = (response) =>
  response?.data?.data ??
  response?.data ??
  response;

const ProductsStock = ({ onAddProduct, onEditProduct }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedSkus, setSelectedSkus] = useState([]);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("edit");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  // Product form
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
  });

  // Variant form
  const [variantForm, setVariantForm] = useState({
    sku: "",
    price: "",
    taxRate: "",
    quantityValue: "",
    unit: "ml",
    packSizeLabel: "",
    isActive: true,
  });

  // =====================================
  // FETCH PRODUCTS
  // =====================================

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getProducts({
        page: 1,
        limit: 100,
      });

      const payload = unwrap(response);

      const productList =
        payload?.products ??
        payload?.items ??
        payload?.data?.products ??
        payload?.data?.items ??
        (Array.isArray(payload?.data) ? payload.data : null) ??
        (Array.isArray(payload) ? payload : []);

      setProducts(Array.isArray(productList) ? productList : []);
    } catch (err) {
      console.error("Products fetch error:", err);

      setError(
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        "Failed to load products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // =====================================
  // CONVERT BACKEND DATA INTO TABLE ROWS
  // =====================================

  const catalogue = useMemo(() => {
    return products.flatMap((product) => {
      const variants = Array.isArray(product.variants)
        ? product.variants
        : [];

      return variants.map((variant) => {
        const inventory = Array.isArray(variant.inventory)
          ? variant.inventory[0]
          : variant.inventory;

        const availableQuantity = Number(
          inventory?.availableQuantity ?? 0
        );

        const reservedQuantity = Number(
          inventory?.reservedQuantity ?? 0
        );

        const available = Math.max(
          0,
          availableQuantity - reservedQuantity
        );

        let status = "Active";

        if (
          product.status !== "ACTIVE" ||
          variant.isActive === false
        ) {
          status = "Inactive";
        } else if (available <= 0) {
          status = "Out of stock";
        } else if (available <= LOW_STOCK_THRESHOLD) {
          status = "Low stock";
        }

        const packSize =
          variant.packSizeLabel ||
          `${variant.quantityValue ?? ""} ${variant.unit ?? ""}`.trim();

        return {
          id: variant.id,
          productId: product.id,
          name: product.name,
          sku: variant.sku,
          packSize,
          available,
          price: Number(variant.price ?? 0),
          status,
          isActive: variant.isActive !== false,
          variant,
          product,
        };
      });
    });
  }, [products]);


  const handleDeleteProduct = async (product) => {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  try {
    await deleteProduct(product.id);
    alert("Product deleted successfully!");
    fetchProducts();
  } catch (error) {
    console.error("Delete product error:", error);
    alert(
      error.response?.data?.error?.message ||
      "Unable to delete product."
    );
  }
};

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredProducts = useMemo(() => {
    return catalogue.filter((product) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(query) ||
        product.sku?.toLowerCase().includes(query) ||
        product.packSize?.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      if (activeTab === "low_stock") {
        return (
          product.status === "Low stock" ||
          product.status === "Out of stock"
        );
      }

      if (activeTab === "inactive") {
        return product.status === "Inactive";
      }

      return true;
    });
  }, [catalogue, searchQuery, activeTab]);

  // =====================================
  // STATISTICS
  // =====================================

  const productStats = useMemo(() => {
    const totalProducts = new Set(
      products.map((product) => product.id)
    ).size;

    const lowStockCount = catalogue.filter(
      (product) =>
        product.status === "Low stock" ||
        product.status === "Out of stock"
    ).length;

    const inactiveCount = catalogue.filter(
      (product) => product.status === "Inactive"
    ).length;

    return [
      {
        id: 1,
        label: "Total products",
        count: totalProducts,
      },
      {
        id: 2,
        label: "Low / out of stock variants",
        count: lowStockCount,
      },
      {
        id: 3,
        label: "Inactive variants",
        count: inactiveCount,
      },
    ];
  }, [products, catalogue]);

  // =====================================
  // STATUS BADGE
  // =====================================

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Active":
        return "bg-[#E5F2E8] text-[#1D4E35]";
      case "Low stock":
        return "bg-[#FBF0D9] text-[#A86A14]";
      case "Out of stock":
        return "bg-[#FBEAEA] text-[#B83232]";
      case "Inactive":
        return "bg-[#F3F2EC] text-[#4E594C]";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // =====================================
  // RESET FORMS
  // =====================================

  const resetVariantForm = () => {
    setVariantForm({
      sku: "",
      price: "",
      taxRate: "",
      quantityValue: "",
      unit: "ml",
      packSizeLabel: "",
      isActive: true,
    });
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
    setSelectedVariant(null);
    setModalError("");
    resetVariantForm();
  };

  // =====================================
  // OPEN EDIT PRODUCT
  // =====================================

  const handleEditProduct = async (row) => {
    try {
      setModalError("");
      setSaving(true);

      const response = await getProductDetails(row.productId);
      const product = unwrap(response);

      const actualProduct =
        product?.product ?? product;

      setSelectedProduct(actualProduct);

      setSelectedVariant(
        actualProduct.variants?.find(
          (variant) => variant.id === row.id
        ) || row.variant
      );

      setProductForm({
        name: actualProduct.name ?? "",
        description: actualProduct.description ?? "",
      });

      const variant =
        actualProduct.variants?.find(
          (item) => item.id === row.id
        ) || row.variant;

      setVariantForm({
        sku: variant.sku ?? "",
        price: variant.price ?? "",
        taxRate: variant.taxRate ?? "",
        quantityValue: variant.quantityValue ?? "",
        unit: variant.unit ?? "ml",
        packSizeLabel: variant.packSizeLabel ?? "",
        isActive: variant.isActive !== false,
      });

      setModalMode("edit");
      setShowModal(true);
    } catch (err) {
      console.error("Product details error:", err);

      alert(
        err.response?.data?.error?.message ||
        "Unable to load product details."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // OPEN ADD VARIANT
  // =====================================

  const handleAddVariant = async (productId) => {
    try {
      setModalError("");
      setSaving(true);

      const response = await getProductDetails(productId);
      const product = unwrap(response);
      const actualProduct = product?.product ?? product;

      setSelectedProduct(actualProduct);
      setSelectedVariant(null);

      setProductForm({
        name: actualProduct.name ?? "",
        description: actualProduct.description ?? "",
      });

      resetVariantForm();

      setModalMode("addVariant");
      setShowModal(true);
    } catch (err) {
      console.error("Product details error:", err);
      alert("Unable to load product details.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // SAVE PRODUCT AND VARIANT
  // =====================================

  const handleSave = async (e) => {
    e.preventDefault();

    if (!selectedProduct) return;

    try {
      setSaving(true);
      setModalError("");

      // Update product details
      if (modalMode === "edit") {
        await updateProduct(selectedProduct.id, {
          name: productForm.name.trim(),
          description: productForm.description,
        });

        // Update selected variant
        await updateProductVariant(selectedVariant.id, {
          sku: variantForm.sku.trim(),
          price: Number(variantForm.price),
          taxRate: Number(variantForm.taxRate || 0),
          quantityValue: Number(variantForm.quantityValue),
          unit: variantForm.unit,
          packSizeLabel: variantForm.packSizeLabel,
          isActive: variantForm.isActive,
        });
      }

      // Add new variant
      if (modalMode === "addVariant") {
        await addProductVariant(selectedProduct.id, {
          sku: variantForm.sku.trim(),
          price: Number(variantForm.price),
          taxRate: Number(variantForm.taxRate || 0),
          quantityValue: Number(variantForm.quantityValue),
          unit: variantForm.unit,
          packSizeLabel: variantForm.packSizeLabel,
          isActive: variantForm.isActive,
        });
      }

      closeModal();
      await fetchProducts();

    } catch (err) {
      console.error("Product save error:", err);

      setModalError(
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        "Unable to save changes."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // ACTIVATE / DEACTIVATE VARIANT
  // =====================================

  const handleToggleVariant = async (row) => {
    try {
      const nextStatus = !row.isActive;

      await updateProductVariant(row.id, {
        isActive: nextStatus,
      });

      await fetchProducts();
    } catch (err) {
      console.error("Variant status error:", err);

      alert(
        err.response?.data?.error?.message ||
        "Unable to update variant status."
      );
    }
  };

  // =====================================
  // ARCHIVE PRODUCT
  // =====================================

  const handleArchiveProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      await updateProductStatus(product.id, "ARCHIVED");
      await fetchProducts();
    } catch (err) {
      console.error("Archive product error:", err);

      alert(
        err.response?.data?.error?.message ||
        "Unable to archive product."
      );
    }
  };

  // =====================================
  // SELECT ALL
  // =====================================

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedSkus(
        filteredProducts.map((product) => product.sku)
      );
    } else {
      setSelectedSkus([]);
    }
  };

  const handleSelectRow = (sku) => {
    setSelectedSkus((prev) =>
      prev.includes(sku)
        ? prev.filter((item) => item !== sku)
        : [...prev, sku]
    );
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex items-center justify-center">
        <p className="text-sm text-[#1B4332]">
          Loading products...
        </p>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-red-600">{error}</p>

        <button
          onClick={fetchProducts}
          className="bg-[#1B4332] text-white px-4 py-2 rounded-lg text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7">
          <div>
            <h1 className="!text-3xl font-medium text-left tracking-tight !mb-1 !text-[#1A4331]">
              Products & stock
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Manage the dairy catalogue, prices and stock availability.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.location.href = "/AddProduct"}
            className="inline-flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg"
          >
            <Plus className="w-4 h-4" />
            Add product
          </button>
        </div>

        {/* STAT CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {productStats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-[#E6E4DC] rounded-xl p-5"
            >
              <div className="text-3xl font-semibold text-[#1A4331] mb-1">
                {stat.count}
              </div>

              <div className="text-xs font-medium text-[#5C635A]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* SEARCH */}

        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C9288] absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              placeholder="Search product or SKU"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            type="button"
            title="Refresh products"
            onClick={fetchProducts}
            className="bg-white border border-[#E2E0D8] p-2.5 rounded-lg"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            title="Filter"
            className="bg-white border border-[#E2E0D8] p-2.5 rounded-lg"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>

        {/* FILTER TABS */}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {productFilterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
                    activeTab === tab.id
                      ? "bg-[#1B4332] text-white"
                      : "bg-white border border-[#E2E0D8] text-[#1A4331]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <h2 className="text-lg font-medium text-left !text-[#1A4331]">
              Dairy catalogue
            </h2>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 bg-white border border-[#E2E0D8] text-xs px-3.5 py-2 rounded-lg"
          >
            <ChevronDown className="w-3.5 h-3.5" />
            Bulk actions
            {selectedSkus.length > 0 && ` (${selectedSkus.length})`}
          </button>
        </div>

        {/* PRODUCT TABLE */}

        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F4EE] border-b text-xs text-[#5C635A]">
                  <th className="py-3.5 pl-4 pr-2">
                    <input
                      type="checkbox"
                      checked={
                        filteredProducts.length > 0 &&
                        filteredProducts.every((product) =>
                          selectedSkus.includes(product.sku)
                        )
                      }
                      onChange={handleSelectAll}
                    />
                  </th>

                  <th className="py-3.5 px-4">Product / SKU</th>
                  <th className="py-3.5 px-4">Pack size</th>
                  <th className="py-3.5 px-4">Available</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-[#FAF9F5]"
                  >
                    <td className="py-4 pl-4 pr-2">
                      <input
                        type="checkbox"
                        checked={selectedSkus.includes(product.sku)}
                        onChange={() => handleSelectRow(product.sku)}
                      />
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-semibold text-xs">
                        {product.name}
                      </div>

                      <div className="text-xs text-[#6B7267] mt-0.5">
                        {product.sku}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-xs">
                      {product.packSize}
                    </td>

                    <td className="py-4 px-4 text-xs">
                      {product.available}
                    </td>

                    <td className="py-4 px-4 text-xs font-medium">
                      ₹{product.price.toFixed(2)}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] ${getStatusBadgeStyle(product.status)}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex justify-end items-center gap-3">

                        <button
                          type="button"
                          title="Edit product and variant"
                          onClick={() => handleEditProduct(product)}
                          className="text-xs font-semibold hover:underline"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          title="Add variant"
                          onClick={() => handleAddVariant(product.productId)}
                          className="text-xs font-semibold hover:underline"
                        >
                          <Plus className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          title={product.isActive ? "Deactivate variant" : "Activate variant"}
                          onClick={() => handleToggleVariant(product)}
                          className="text-xs font-semibold"
                        >
                          <Power
                            className={`w-4 h-4 ${
                              product.isActive
                                ? "text-green-700"
                                : "text-gray-400"
                            }`}
                          />
                        </button>

                        <button
  onClick={() => handleDeleteProduct(product)}
  title="Delete Product"
  className="text-red-600 hover:bg-red-50 p-2 rounded-lg"
>
  <Trash2 size={18} />
</button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-xs text-[#6B7267]">
                      No matching products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t bg-white text-xs text-[#6B7267]">
            Showing {filteredProducts.length} records
          </div>
        </div>
      </div>

      {/* =====================================
          EDIT PRODUCT / VARIANT MODAL
      ===================================== */}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between px-6 py-4 border-b">
              <div>
                <h2 className="text-lg font-semibold text-left !text-[#1B4332]">
                  {modalMode === "addVariant"
                    ? "Add new variant"
                    : "Edit product & variant"}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  {selectedProduct?.name}
                </p>
              </div>

              <button type="button" onClick={closeModal}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">

              {/* PRODUCT INFORMATION */}

              {modalMode === "edit" && (
                <div>
                  <h3 className="font-semibold text-left !text-sm mb-3">
                    Product information
                  </h3>

                  <div className="space-y-3 text-left">
                    <div>
                      <label className="text-xs font-medium text-left">
                        Product name
                      </label>

                      <input
                        required
                        value={productForm.name}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            name: e.target.value,
                          })
                        }
                        className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium">
                        Description
                      </label>

                      <textarea
                        rows="3"
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            description: e.target.value,
                          })
                        }
                        className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* VARIANT INFORMATION */}

              <div>
                <h3 className="font-semibold text-left !text-sm mb-3">
                  Variant information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">

                  <div>
                    <label className="text-xs font-medium">SKU</label>
                    <input
                      required
                      value={variantForm.sku}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          sku: e.target.value,
                        })
                      }
                      className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium">
                      Price (₹)
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={variantForm.price}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          price: e.target.value,
                        })
                      }
                      className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium">
                      Tax rate (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={variantForm.taxRate}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          taxRate: e.target.value,
                        })
                      }
                      className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium">
                      Pack quantity
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={variantForm.quantityValue}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          quantityValue: e.target.value,
                        })
                      }
                      className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium">
                      Unit
                    </label>
                    <select
                      value={variantForm.unit}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          unit: e.target.value,
                        })
                      }
                      className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="ml">ml</option>
                      <option value="L">L</option>
                      <option value="g">g</option>
                      <option value="kg">kg</option>
                      <option value="piece">piece</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-medium">
                      Pack size label
                    </label>
                    <input
                      value={variantForm.packSizeLabel}
                      onChange={(e) =>
                        setVariantForm({
                          ...variantForm,
                          packSizeLabel: e.target.value,
                        })
                      }
                      placeholder="Example: 500 ml"
                      className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>

                </div>

                <label className="flex items-center gap-2 mt-4 text-sm">
                  <input
                    type="checkbox"
                    checked={variantForm.isActive}
                    onChange={(e) =>
                      setVariantForm({
                        ...variantForm,
                        isActive: e.target.checked,
                      })
                    }
                  />
                  Variant active
                </label>
              </div>

              {modalError && (
                <div className="bg-red-50 text-red-700 rounded-lg p-3 text-sm">
                  {modalError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#1B4332] text-white text-sm disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : modalMode === "addVariant"
                      ? "Add variant"
                      : "Save changes"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsStock;
