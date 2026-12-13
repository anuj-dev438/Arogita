
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Loader2,
  Package,
  AlertCircle,
} from "lucide-react";

import { getProducts } from "../../services/productService";
import { createSubscriptionPlan } from "../../services/subscriptionService";

const CreateSubscriptionPlan = ({ onBack, onSuccess }) => {
  const navigate = useNavigate();
  const handleBack = () => (onBack ? onBack() : navigate("/subscription-plans"));

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    billingType: "DAILY",
    durationDays: 30,
    freeDeliveryDays: 3,
    items: [
      {
        variantId: "",
        dailyQuantity: 1,
      },
    ],
  });

  const [variants, setVariants] = useState([]);
  const [loadingVariants, setLoadingVariants] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================
  // FETCH PRODUCT VARIANTS
  // =====================================

  useEffect(() => {
    const fetchVariants = async () => {
      try {
        setLoadingVariants(true);

        const response = await getProducts({
          page: 1,
          limit: 100,
          status: "ACTIVE",
        });

        const result = response?.data ?? response;

        const productsList =
          result?.products ??
          result?.items ??
          result?.data?.products ??
          result?.data?.items ??
          (Array.isArray(result) ? result : []);

        const flattenedVariants = (Array.isArray(productsList) ? productsList : []).flatMap(
          (product) =>
            (product.variants || [])
              .filter((v) => v.isActive !== false)
              .map((variant) => ({
                ...variant,
                product: {
                  id: product.id,
                  name: product.name,
                },
              }))
        );

        setVariants(flattenedVariants);
      } catch (err) {
        console.error("Variants API Error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load product variants."
        );
      } finally {
        setLoadingVariants(false);
      }
    };

    fetchVariants();
  }, []);

  // =====================================
  // FORM HANDLERS
  // =====================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleNameChange = (e) => {
    const name = e.target.value;

    setForm((prev) => ({
      ...prev,
      name,
      slug: generateSlug(name),
    }));
  };

  const handleItemChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]:
                field === "dailyQuantity"
                  ? value
                  : value,
            }
          : item
      ),
    }));
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          variantId: "",
          dailyQuantity: 1,
        },
      ],
    }));
  };

  const removeItem = (index) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  // =====================================
  // PRICE CALCULATION
  // =====================================

  const getVariantPrice = (variantId) => {
    const variant = variants.find(
      (item) => item.id === variantId
    );

    return Number(variant?.price || 0);
  };

  const dailyTotal = form.items.reduce((total, item) => {
    return (
      total +
      Number(item.dailyQuantity || 0) *
        getVariantPrice(item.variantId)
    );
  }, 0);

  // =====================================
  // SUBMIT FORM
  // =====================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      if (!form.name.trim()) {
        setError("Plan name is required.");
        return;
      }

      if (!form.slug.trim()) {
        setError("Plan slug is required.");
        return;
      }

      if (!form.items.length) {
        setError("At least one product is required.");
        return;
      }

      const hasInvalidItem = form.items.some(
        (item) =>
          !item.variantId ||
          !Number.isFinite(Number(item.dailyQuantity)) ||
          Number(item.dailyQuantity) <= 0
      );

      if (hasInvalidItem) {
        setError(
          "Please select a product and enter a valid daily quantity for every item."
        );
        return;
      }

      const variantIds = form.items.map((item) => item.variantId);

      if (new Set(variantIds).size !== variantIds.length) {
        setError("A product variant can only be added once.");
        return;
      }

      if (
        form.billingType === "FIXED_CYCLE" &&
        Number(form.durationDays) <= 0
      ) {
        setError("Enter a valid plan duration.");
        return;
      }

      const payload = {
        plan: {
          name: form.name.trim(),
          slug: form.slug.trim(),
          ...(form.description.trim()
            ? { description: form.description.trim() }
            : {}),
          billingType: form.billingType,
          ...(form.billingType === "FIXED_CYCLE"
            ? { durationDays: Number(form.durationDays) }
            : {}),
          freeDeliveryDays: Number(form.freeDeliveryDays || 0),
        },
        items: form.items.map((item) => ({
          variantId: item.variantId,
          dailyQuantity: Number(item.dailyQuantity),
        })),
      };

      setSaving(true);

      await createSubscriptionPlan(payload);

      setSuccess("Subscription plan created successfully!");

      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/subscription-plans");
      }
    } catch (err) {
      console.error("Create Plan Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to create subscription plan."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#FCFBF7] p-1 md:p-2">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}
        <div className="text-left">
 <button
            type="button"
            onClick={handleBack}
            className="rounded-lg border border-[#E2E0D8] bg-white p-2 hover:bg-gray-50 text-left"
          >
            <ArrowLeft size={19} />
          </button>
          </div>
        <div className="mb-4 flex items-center gap-1 text-left">
         

          <div>
            <h1 className="!text-3xl font-bold !mb-2 !text-[#1B4332]">
              Create Subscription Plan
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Configure a new dairy subscription plan.
            </p>
          </div>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* BASIC DETAILS */}

          <section className="rounded-2xl border border-[#E6E4DC] bg-white p-5 md:p-6">
            <h2 className="mb-5 text-lg font-bold text-left !text-[#1B4332]">
              Basic Information
            </h2>

            <div className="grid gap-4 md:grid-cols-2 text-left">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Plan Name *
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Family Milk Plan"
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#1B4332]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Plan Slug *
                </label>

                <input
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="family-milk-plan"
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#1B4332]"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium">
                  Description
                </label>

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Describe your subscription plan..."
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>
          </section>

          {/* BILLING DETAILS */}

          <section className="rounded-2xl border border-[#E6E4DC] bg-white p-5 md:p-6">
            <h2 className="mb-5 text-lg font-bold text-left !text-[#1B4332]">
              Billing & Duration
            </h2>

            <div className="grid gap-4 md:grid-cols-3 text-left">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Billing Type *
                </label>

                <select
                  name="billingType"
                  value={form.billingType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#1B4332]"
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="FIXED_CYCLE">Fixed Cycle</option>
                </select>
              </div>

              {form.billingType === "FIXED_CYCLE" && (
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Duration (Days) *
                  </label>

                  <input
                    type="number"
                    name="durationDays"
                    min="1"
                    value={form.durationDays}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#1B4332]"
                  />
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Free Delivery Days
                </label>

                <input
                  type="number"
                  name="freeDeliveryDays"
                  min="0"
                  value={form.freeDeliveryDays}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-[#1B4332]"
                />
              </div>
            </div>
          </section>

          {/* PRODUCTS */}

          <section className="rounded-2xl border border-[#E6E4DC] bg-white p-5 md:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-left !text-[#1B4332]">
                  Plan Products
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Select variants and their daily quantities.
                </p>
              </div>

              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143326]"
              >
                <Plus size={17} />
                Add Product
              </button>
            </div>

            {loadingVariants ? (
              <div className="flex items-center gap-2 py-8 text-sm text-gray-500">
                <Loader2 size={19} className="animate-spin" />
                Loading product variants...
              </div>
            ) : (
              <div className="space-y-4">
                {form.items.map((item, index) => {
                  const variant = variants.find(
                    (v) => v.id === item.variantId
                  );

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-1 items-end gap-3 rounded-xl bg-[#F8F9F5] p-4 md:grid-cols-[1fr_150px_110px]"
                    >
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-gray-600">
                          Product Variant
                        </label>

                        <select
                          value={item.variantId}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "variantId",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#1B4332]"
                        >
                          <option value="">
                            Select product variant
                          </option>

                          {variants.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.product?.name || v.name || v.variantName || "Product"}
                              {" - "}
                              {v.variantName || v.name || ""}
                              {" - ₹"}
                              {v.price ?? 0}
                            </option>
                          ))}
                        </select>

                        {variant && (
                          <p className="mt-2 text-xs text-gray-500">
                            Price: ₹{Number(variant.price || 0).toFixed(2)}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-semibold text-gray-600">
                          Daily Quantity
                        </label>

                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.dailyQuantity}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "dailyQuantity",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-[#1B4332]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        disabled={form.items.length === 1}
                        className="flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white p-3 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* PRICE SUMMARY */}

          <section className="rounded-2xl border border-[#DCE7DC] bg-[#F1F6ED] p-5 md:p-6">
            <div className="flex items-center gap-2">
              <Package size={20} className="text-[#1B4332]" />

              <h2 className="font-bold text-[#1B4332]">
                Plan Price Summary
              </h2>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Estimated daily cost
              </span>

              <span className="text-2xl font-bold text-[#1B4332]">
                ₹{dailyTotal.toFixed(2)}
              </span>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Calculated using selected variant prices and daily quantities.
              Final pricing is calculated by the backend.
            </p>
          </section>

          {/* SUBMIT */}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleBack}
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || loadingVariants || variants.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4332] px-7 py-3 text-sm font-semibold text-white hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving ? "Creating Plan..." : "Create Subscription Plan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateSubscriptionPlan;
