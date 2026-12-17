
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  RefreshCw,
  Package,
  IndianRupee,
  CheckCircle,
  XCircle,
  Power,
  Eye,
  X,
  Loader2,
  AlertCircle,
  Pencil,
  Save,
  CalendarDays,
} from "lucide-react";

import {
  getSubscriptionPlans,
  updateSubscriptionPlan,
  activateSubscriptionPlan,
  deactivateSubscriptionPlan,
} from "../../services/subscriptionService";

const SubscriptionPlan = ({ onCreatePlan }) => {
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [editingPlan, setEditingPlan] = useState(null);

  const [actionLoading, setActionLoading] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    billingType: "DAILY",
    durationDays: "",
    freeDeliveryDays: 0,
    startsAt: "",
    endsAt: "",
  });

  // ==========================================
  // DATE HELPERS
  // ==========================================

  const toDateTimeLocal = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
  };

  const toISOStringOrUndefined = (value) => {
    if (!value) return undefined;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new Error("Please enter a valid date.");
    }

    return date.toISOString();
  };

  // ==========================================
  // FETCH PLANS
  // ==========================================

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSubscriptionPlans({
        page: 1,
        limit: 100,
      });

      const data =
        response?.data?.plans ??
        response?.data?.items ??
        response?.data ??
        response?.plans ??
        response?.items ??
        [];

      setPlans(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch subscription plans:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load subscription plans."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // ==========================================
  // EDIT PLAN
  // ==========================================

  const openEditModal = (plan) => {
    setError("");
    setSuccess("");
    setSelectedPlan(null);
    setEditingPlan(plan);

    setEditForm({
      name: plan.name || "",
      description: plan.description || "",
      billingType: plan.billingType || "DAILY",
      durationDays:
        plan.durationDays != null ? String(plan.durationDays) : "",
      freeDeliveryDays:
        plan.freeDeliveryDays != null
          ? String(plan.freeDeliveryDays)
          : "0",
      startsAt: toDateTimeLocal(plan.startsAt),
      endsAt: toDateTimeLocal(plan.endsAt),
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdatePlan = async (e) => {
    e.preventDefault();

    if (!editingPlan?.id) {
      setError("Plan ID is missing.");
      return;
    }

    if (!editForm.name.trim()) {
      setError("Plan name is required.");
      return;
    }

    if (!editForm.billingType) {
      setError("Please select a billing type.");
      return;
    }

    const durationDays = Number(editForm.durationDays);
    const freeDeliveryDays = Number(editForm.freeDeliveryDays);

    if (
      editForm.durationDays !== "" &&
      (!Number.isInteger(durationDays) || durationDays < 1)
    ) {
      setError("Duration must be at least 1 day.");
      return;
    }

    if (
      !Number.isInteger(freeDeliveryDays) ||
      freeDeliveryDays < 0
    ) {
      setError("Free delivery days must be 0 or greater.");
      return;
    }

    try {
      setSavingEdit(true);
      setError("");
      setSuccess("");

      // Backend UpdateSubscriptionPlanSchema accepts a flat payload.
      // Do not send slug, items, price, or isActive here.
      const payload = {
        name: editForm.name.trim(),
        description: editForm.description.trim(),
        billingType: editForm.billingType,
        freeDeliveryDays,
      };

      if (editForm.durationDays !== "") {
        payload.durationDays = durationDays;
      }

      const startsAt = toISOStringOrUndefined(editForm.startsAt);
      const endsAt = toISOStringOrUndefined(editForm.endsAt);

      if (startsAt) payload.startsAt = startsAt;
      if (endsAt) payload.endsAt = endsAt;

      await updateSubscriptionPlan(editingPlan.id, payload);

      setEditingPlan(null);
      setSuccess("Subscription plan updated successfully.");

      await fetchPlans();
    } catch (err) {
      console.error("Update subscription plan:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update subscription plan."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // ==========================================
  // ACTIVATE / DEACTIVATE PLAN
  // ==========================================

  const handleStatusChange = async (plan) => {
    try {
      setActionLoading(plan.id);
      setError("");
      setSuccess("");

      if (plan.isActive) {
        await deactivateSubscriptionPlan(plan.id);
        setSuccess("Subscription plan deactivated successfully.");
      } else {
        await activateSubscriptionPlan(plan.id);
        setSuccess("Subscription plan activated successfully.");
      }

      await fetchPlans();
    } catch (err) {
      console.error("Update plan status:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update plan status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // ==========================================
  // SEARCH AND FILTER
  // ==========================================

  const filteredPlans = plans.filter((plan) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      plan.name?.toLowerCase().includes(query) ||
      plan.slug?.toLowerCase().includes(query);

    const matchesFilter =
      activeFilter === "ALL" ||
      (activeFilter === "ACTIVE" && plan.isActive) ||
      (activeFilter === "INACTIVE" && !plan.isActive);

    return matchesSearch && matchesFilter;
  });

  const activeCount = plans.filter((p) => p.isActive).length;
  const inactiveCount = plans.length - activeCount;

  const formatPrice = (price) =>
    `₹${Number(price || 0).toFixed(2)}`;

  const getDailyCost = (plan) => {
    if (plan.totalDailyCost != null) {
      return Number(plan.totalDailyCost);
    }

    return (plan.items || []).reduce((total, item) => {
      const quantity = Number(item.dailyQuantity || 0);
      const price = Number(
        item.variant?.price ?? item.unitPrice ?? 0
      );

      return total + quantity * price;
    }, 0);
  };

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#fcfaf4] md:p-2">

      {/* HEADER */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="!text-3xl font-bold !mb-0 text-left !text-[#1b462e]">
            Subscription Plans
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage dairy subscription plans and pricing.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchPlans}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#dce7dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#1b462e] hover:bg-green-50 disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() =>
              onCreatePlan
                ? onCreatePlan()
                : navigate("/subscription-plans/create")
            }
            className="flex items-center gap-2 rounded-xl bg-[#1b462e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2e6445]"
          >
            <Plus size={18} />
            Create Plan
          </button>
        </div>
      </div>

      {/* SUCCESS */}
      {success && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle size={19} />
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* STATS */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Plans"
          value={plans.length}
          icon={<Package size={22} />}
        />

        <StatCard
          title="Active Plans"
          value={activeCount}
          icon={<CheckCircle size={22} />}
          color="text-green-700"
        />

        <StatCard
          title="Inactive Plans"
          value={inactiveCount}
          icon={<XCircle size={22} />}
          color="text-orange-600"
        />
      </div>

      {/* SEARCH AND FILTER */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#e5eadd] bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscription plans..."
            className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#2e6445]"
          />
        </div>

        <div className="flex gap-2">
          {["ALL", "ACTIVE", "INACTIVE"].map((filter) => (
            <button
              type="button"
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-lg px-4 py-2 text-xs font-bold ${
                activeFilter === filter
                  ? "bg-[#1b462e] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-green-50"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* PLANS */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center gap-3 text-[#1b462e]">
          <Loader2 className="animate-spin" size={25} />
          <span className="font-medium">Loading plans...</span>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <Package size={40} className="mx-auto mb-3 text-gray-300" />

          <h3 className="font-semibold text-gray-700">
            No subscription plans found
          </h3>

          <p className="mt-1 text-sm text-gray-400">
            Create a plan or change your search filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {filteredPlans.map((plan) => (
            <div
              key={plan.id}
              className="overflow-hidden rounded-2xl border border-[#e5eadd] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="p-5">

                {/* PLAN TITLE */}
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-[#1b462e]">
                      {plan.name}
                    </h3>

                    <p className="mt-1 break-all text-xs text-gray-400">
                      {plan.slug}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      plan.isActive
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {plan.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* PRICE */}
                <div className="mb-4 rounded-xl bg-[#f4f8f1] p-4">
                  <p className="text-xs text-gray-500">
                    Estimated Daily Cost
                  </p>

                  <div className="mt-1 flex items-center gap-1">
                    <IndianRupee
                      size={21}
                      className="text-[#1b462e]"
                    />

                    <span className="text-2xl font-bold text-[#1b462e]">
                      {getDailyCost(plan).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* DETAILS */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Billing Type
                    </span>

                    <span className="font-semibold text-gray-700">
                      {plan.billingType || "N/A"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Duration
                    </span>

                    <span className="font-semibold text-gray-700">
                      {plan.durationDays
                        ? `${plan.durationDays} Days`
                        : "Flexible"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Free Delivery Days
                    </span>

                    <span className="font-semibold text-gray-700">
                      {plan.freeDeliveryDays ?? 0} Days
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-500">
                      Products
                    </span>

                    <span className="font-semibold text-gray-700">
                      {plan.items?.length ?? 0}
                    </span>
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="mt-5 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className="flex items-center justify-center gap-2 rounded-lg border border-[#dce7dc] py-2.5 text-sm font-semibold text-[#1b462e] hover:bg-green-50"
                  >
                    <Eye size={16} />
                    Details
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(plan)}
                    className="flex items-center justify-center gap-2 rounded-lg border border-[#dce7dc] py-2.5 text-sm font-semibold text-[#1b462e] hover:bg-green-50"
                  >
                    <Pencil size={16} />
                    Edit Plan
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(plan)}
                    disabled={actionLoading === plan.id}
                    className={`col-span-2 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
                      plan.isActive
                        ? "bg-orange-500 hover:bg-orange-600"
                        : "bg-[#1b462e] hover:bg-[#2e6445]"
                    }`}
                  >
                    {actionLoading === plan.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Power size={16} />
                    )}

                    {plan.isActive ? "Deactivate Plan" : "Activate Plan"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ======================================
          EDIT PLAN MODAL
      ====================================== */}
      {editingPlan && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-bold !text-[#1b462e] text-left">
                  Edit Subscription Plan
                </h2>

                <p className="mt-1 text-xs text-gray-500 text-left">
                  Update the details of {editingPlan.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                disabled={savingEdit}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdatePlan} className="space-y-5 p-6 text-left">

              {/* PLAN NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Plan Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  maxLength={200}
                  required
                  placeholder="Enter plan name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  maxLength={1000}
                  rows={3}
                  placeholder="Enter plan description"
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {editForm.description.length}/1000
                </p>
              </div>

              {/* BILLING TYPE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Billing Type <span className="text-red-500">*</span>
                </label>

                <select
                  name="billingType"
                  value={editForm.billingType}
                  onChange={handleEditChange}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                >
                  <option value="DAILY">Daily</option>
                  <option value="WEEKLY">Weekly</option>
                  <option value="MONTHLY">Monthly</option>
                  <option value="FIXED_CYCLE">Fixed Cycle</option>
                </select>
              </div>

              {/* DURATION AND FREE DELIVERY */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Duration (Days)
                  </label>

                  <input
                    type="number"
                    name="durationDays"
                    value={editForm.durationDays}
                    onChange={handleEditChange}
                    min="1"
                    step="1"
                    placeholder="Leave blank for flexible"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                  />

                  <p className="mt-1 text-xs text-gray-400">
                    Leave blank for a flexible duration.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Free Delivery Days
                  </label>

                  <input
                    type="number"
                    name="freeDeliveryDays"
                    value={editForm.freeDeliveryDays}
                    onChange={handleEditChange}
                    min="0"
                    step="1"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              {/* START AND END DATE */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <CalendarDays size={15} />
                    Start Date
                  </label>

                  <input
                    type="datetime-local"
                    name="startsAt"
                    value={editForm.startsAt}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <CalendarDays size={15} />
                    End Date
                  </label>

                  <input
                    type="datetime-local"
                    name="endsAt"
                    value={editForm.endsAt}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-green-100"
                  />
                </div>
              </div>

              {/* NOTE */}
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                <strong>Note:</strong> This update changes plan details only.
                Included products, product quantities, slug, pricing and
                activation status are not changed by this API.
              </div>

              {/* BUTTONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  disabled={savingEdit}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#1b462e] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2e6445] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingEdit ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================
          PLAN DETAILS MODAL
      ====================================== */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold !text-[#1b462e]">
                Plan Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="text-lg font-bold text-gray-800">
              {selectedPlan.name}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              {selectedPlan.description || "No description available."}
            </p>

            <div className="my-5 grid grid-cols-2 gap-3">
              <DetailBox
                label="Daily Cost"
                value={formatPrice(getDailyCost(selectedPlan))}
              />

              <DetailBox
                label="Duration"
                value={
                  selectedPlan.durationDays
                    ? `${selectedPlan.durationDays} Days`
                    : "Flexible"
                }
              />

              <DetailBox
                label="Billing Type"
                value={selectedPlan.billingType || "N/A"}
              />

              <DetailBox
                label="Free Delivery"
                value={`${selectedPlan.freeDeliveryDays ?? 0} Days`}
              />
            </div>

            <h4 className="mb-3 font-bold text-[#1b462e]">
              Included Products
            </h4>

            <div className="space-y-2">
              {(selectedPlan.items || []).map((item) => (
                <div
                  key={item.id || item.variantId}
                  className="flex items-center justify-between rounded-xl bg-gray-50 p-3"
                >
                  <div>
                    <p className="font-semibold text-gray-700">
                      {item.variant?.product?.name ||
                        item.variant?.name ||
                        item.variant?.variantName ||
                        "Product"}
                    </p>

                    <p className="text-xs text-gray-400">
                      Quantity: {item.dailyQuantity}{" "}
                      {item.variant?.unit || ""}
                    </p>
                  </div>

                  <span className="font-bold text-[#1b462e]">
                    {formatPrice(
                      Number(item.dailyQuantity || 0) *
                        Number(
                          item.variant?.price ??
                            item.unitPrice ??
                            0
                        )
                    )}
                  </span>
                </div>
              ))}

              {(!selectedPlan.items ||
                selectedPlan.items.length === 0) && (
                <p className="text-sm text-gray-400">
                  No products found in this plan.
                </p>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => openEditModal(selectedPlan)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#dce7dc] py-3 font-semibold text-[#1b462e] hover:bg-green-50"
              >
                <Pencil size={16} />
                Edit Plan
              </button>

              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="rounded-xl bg-[#1b462e] py-3 font-semibold text-white hover:bg-[#2e6445]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// SMALL COMPONENTS
// ==========================================

const StatCard = ({
  title,
  value,
  icon,
  color = "text-[#1b462e]",
}) => (
  <div className="flex items-center gap-4 rounded-2xl border border-[#e5eadd] bg-white p-5 shadow-sm">
    <div className={`rounded-xl bg-[#f1f6ed] p-3 ${color}`}>
      {icon}
    </div>

    <div>
      <p className="text-sm text-gray-500">{title}</p>

      <h2 className="text-2xl font-bold text-[#1b462e]">
        {value}
      </h2>
    </div>
  </div>
);

const DetailBox = ({ label, value }) => (
  <div className="rounded-xl bg-[#f4f8f1] p-3">
    <p className="text-xs text-gray-500">{label}</p>

    <p className="mt-1 break-words text-sm font-bold text-[#1b462e]">
      {value}
    </p>
  </div>
);

export default SubscriptionPlan;
