
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  RefreshCw,
  Package,
  IndianRupee,
  CalendarDays,
  CheckCircle,
  XCircle,
  Power,
  Eye,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  getSubscriptionPlans,
  activateSubscriptionPlan,
  deactivateSubscriptionPlan,
} from "../../services/subscriptionService";

const SubscriptionPlan = ({ onCreatePlan }) => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  // Fetch plans from backend
  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSubscriptionPlans({
        page: 1,
        limit: 100,
      });

      // Supports common API response structures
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

  // Activate / Deactivate plan
  const handleStatusChange = async (plan) => {
    try {
      setActionLoading(plan.id);
      setError("");

      if (plan.isActive) {
        await deactivateSubscriptionPlan(plan.id);
      } else {
        await activateSubscriptionPlan(plan.id);
      }

      await fetchPlans();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update plan status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // Search and filter
  const filteredPlans = plans.filter((plan) => {
    const matchesSearch =
      plan.name?.toLowerCase().includes(search.toLowerCase()) ||
      plan.slug?.toLowerCase().includes(search.toLowerCase());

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
            onClick={fetchPlans}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#dce7dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#1b462e] hover:bg-green-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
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

      {/* ERROR */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span>{error}</span>
          <button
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
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#1b462e]">
                      {plan.name}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                      {plan.slug}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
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
                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Billing Type
                    </span>
                    <span className="font-semibold text-gray-700">
                      {plan.billingType || "N/A"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Duration
                    </span>
                    <span className="font-semibold text-gray-700">
                      {plan.durationDays
                        ? `${plan.durationDays} Days`
                        : "Flexible"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Free Delivery Days
                    </span>
                    <span className="font-semibold text-gray-700">
                      {plan.freeDeliveryDays ?? 0} Days
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">
                      Products
                    </span>
                    <span className="font-semibold text-gray-700">
                      {plan.items?.length ?? 0}
                    </span>
                  </div>
                </div>

                {/* ACTIONS */}
                <div className="mt-5 flex gap-2 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => setSelectedPlan(plan)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#dce7dc] py-2.5 text-sm font-semibold text-[#1b462e] hover:bg-green-50"
                  >
                    <Eye size={16} />
                    Details
                  </button>

                  <button
                    onClick={() => handleStatusChange(plan)}
                    disabled={actionLoading === plan.id}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${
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

                    {plan.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PLAN DETAILS MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold !text-[#1b462e]">
                Plan Details
              </h2>

              <button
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
                      Number(item.variant?.price ?? item.unitPrice ?? 0)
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

            <button
              onClick={() => setSelectedPlan(null)}
              className="mt-6 w-full rounded-xl bg-[#1b462e] py-3 font-semibold text-white hover:bg-[#2e6445]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// SMALL COMPONENTS
// ==========================================

const StatCard = ({ title, value, icon, color = "text-[#1b462e]" }) => (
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
