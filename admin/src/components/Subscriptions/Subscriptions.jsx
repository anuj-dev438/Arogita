
import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
} from "react";

import {
  Search,
  ListFilter,
  Plus,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { getAdminSubscriptions } from "../../services/subscriptionService";
import { useNavigate } from "react-router-dom";

const subscriptionFilterTabs = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "paused", label: "Paused" },
  { id: "renewing", label: "Renews soon" },
  { id: "cancelled", label: "Cancelled" },
];

const Subscriptions = ({  onManagePlan }) => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
const navigate =useNavigate();
  // =====================================
  // FETCH SUBSCRIPTIONS
  // =====================================

  const fetchSubscriptions = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await getAdminSubscriptions({
        page: 1,
        limit: 100,
        sortOrder: "desc",
      });

      // Axios service already returns response.data.
      // Handle common nested API response structures.
      const result = response?.data ?? response;

      const records =
        Array.isArray(result)
          ? result
          : Array.isArray(result?.subscriptions)
            ? result.subscriptions
            : Array.isArray(result?.items)
              ? result.items
              : Array.isArray(result?.data?.subscriptions)
                ? result.data.subscriptions
                : Array.isArray(result?.data?.items)
                  ? result.data.items
                  : [];

      setSubscriptions(records);
      setSelectedIds([]);
    } catch (err) {
      console.error("Subscription API Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load subscriptions."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  // =====================================
  // HELPERS
  // =====================================

  const getCustomerName = (subscription) => {
    const user = subscription.user || subscription.customer;

    return (
      user?.name ||
      user?.fullName ||
      user?.firstName ||
      user?.phone ||
      user?.email ||
      "Customer"
    );
  };

  const getPlanName = (subscription) => {
    return (
      subscription.plan?.name ||
      subscription.subscriptionPlan?.name ||
      subscription.planName ||
      "Custom subscription"
    );
  };

  const getProductName = (subscription) => {
    const items =
      subscription.items ||
      subscription.subscriptionItems ||
      [];

    if (!items.length) return "No products";

    return items
      .map((item) => {
        return (
          item.variant?.product?.name ||
          item.variant?.name ||
          item.productVariant?.name ||
          item.product?.name ||
          item.variantName ||
          "Milk product"
        );
      })
      .join(", ");
  };

  const getFrequency = (subscription) => {
    const frequency = subscription.frequency || "DAILY";

    const labels = {
      DAILY: "Daily",
      ALTERNATE: "Alternate days",
      WEEKEND: "Weekends",
    };

    return labels[frequency] || frequency;
  };

  const getStatus = (subscription) => {
    return String(subscription.status || "").toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not scheduled";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      ACTIVE: "Active",
      PAUSED: "Paused",
      CANCELLED: "Cancelled",
      PENDING_PAYMENT: "Pending payment",
      EXPIRED: "Expired",
      COMPLETED: "Completed",
    };

    return labels[status] || status || "Unknown";
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "ACTIVE":
        return "bg-[#E5F2E8] text-[#1D4E35]";

      case "PAUSED":
        return "bg-[#FBF0D9] text-[#A86A14]";

      case "CANCELLED":
      case "EXPIRED":
        return "bg-[#FBEAEA] text-[#B83232]";

      case "PENDING_PAYMENT":
        return "bg-blue-50 text-blue-700";

      case "COMPLETED":
        return "bg-gray-100 text-gray-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // =====================================
  // RENEWAL FILTER
  // =====================================

  const isRenewingSoon = (subscription) => {
    if (!subscription.endsOn) return false;

    const status = getStatus(subscription);

    if (status !== "ACTIVE") return false;

    const endDate = new Date(subscription.endsOn);

    if (Number.isNaN(endDate.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextSevenDays = new Date(today);
    nextSevenDays.setDate(today.getDate() + 7);
    nextSevenDays.setHours(23, 59, 59, 999);

    return endDate >= today && endDate <= nextSevenDays;
  };

  // =====================================
  // FILTER SUBSCRIPTIONS
  // =====================================

  const filteredPlans = useMemo(() => {
    return subscriptions.filter((subscription) => {
      const id = String(subscription.id || "").toLowerCase();

      const customer = getCustomerName(subscription).toLowerCase();

      const product = getProductName(subscription).toLowerCase();

      const plan = getPlanName(subscription).toLowerCase();

      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        !query ||
        id.includes(query) ||
        customer.includes(query) ||
        product.includes(query) ||
        plan.includes(query);

      if (!matchesSearch) return false;

      const status = getStatus(subscription);

      if (activeTab === "active") {
        return status === "ACTIVE";
      }

      if (activeTab === "paused") {
        return status === "PAUSED";
      }

      if (activeTab === "cancelled") {
        return status === "CANCELLED";
      }

      if (activeTab === "renewing") {
        return isRenewingSoon(subscription);
      }

      return true;
    });
  }, [subscriptions, searchQuery, activeTab]);

  // =====================================
  // STATISTICS
  // =====================================

  const stats = useMemo(() => {
    return [
      {
        id: 1,
        label: "Total subscriptions",
        count: subscriptions.length,
      },
      {
        id: 2,
        label: "Active subscriptions",
        count: subscriptions.filter(
          (item) => getStatus(item) === "ACTIVE"
        ).length,
      },
      {
        id: 3,
        label: "Paused subscriptions",
        count: subscriptions.filter(
          (item) => getStatus(item) === "PAUSED"
        ).length,
      },
    ];
  }, [subscriptions]);

  // =====================================
  // SELECT ROWS
  // =====================================

  const allVisibleSelected =
    filteredPlans.length > 0 &&
    filteredPlans.every((item) => selectedIds.includes(item.id));

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds((prev) => {
        const newIds = filteredPlans.map((item) => item.id);

        return [...new Set([...prev, ...newIds])];
      });
    } else {
      const visibleIds = filteredPlans.map((item) => item.id);

      setSelectedIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-7 h-7 animate-spin mx-auto text-[#1B4332]" />

          <p className="mt-3 text-sm text-[#6B7267]">
            Loading subscriptions...
          </p>
        </div>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error && subscriptions.length === 0) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] p-6">
        <div className="max-w-xl mx-auto bg-white border border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={28} />

          <p className="text-red-600 text-sm mb-4">
            {error}
          </p>

          <button
            onClick={() => fetchSubscriptions()}
            className="px-5 py-2 bg-[#1B4332] text-white rounded-lg text-sm"
          >
            Try again
          </button>
        </div>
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

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 text-left -mt-7">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight !mb-1 !text-[#1A4331]">
              Subscriptions
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Manage milk plans, scheduled pauses and renewals.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchSubscriptions(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 border border-[#E2E0D8] bg-white px-3 py-2.5 rounded-lg text-sm hover:bg-[#F5F4EE] disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${
                  refreshing ? "animate-spin" : ""
                }`}
              />

              Refresh
            </button>

            <button
  type="button"
  onClick={() => navigate("/subscription-plans")}
  className="inline-flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg"
>
  <Plus className="w-4 h-4" />
  <span>Available Plans</span>
</button>
          </div>
        </div>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>

            <button onClick={() => setError("")}>
              ×
            </button>
          </div>
        )}

        {/* STAT CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm"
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
              placeholder="Search subscription or customer"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm text-[#1A4331] placeholder-[#8C9288] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            type="button"
            title="Filter subscriptions"
            onClick={() => setActiveTab("all")}
            className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] p-2.5 rounded-lg"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>

        {/* FILTER TABS */}

        <div className="flex flex-wrap items-center gap-2 mb-6">
          {subscriptionFilterTabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#1B4332] text-white"
                    : "bg-white border border-[#E2E0D8] text-[#1A4331] hover:bg-[#F5F4EE]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TABLE TITLE */}

        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="text-lg font-medium text-left !text-[#1A4331]">
            Customer subscriptions
          </h2>

          {selectedIds.length > 0 && (
            <span className="text-xs font-medium text-[#1B4332]">
              {selectedIds.length} selected
            </span>
          )}
        </div>

        {/* TABLE */}

        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">
                  <th className="py-3.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={handleSelectAll}
                      className="w-4 h-4 accent-[#1B4332] cursor-pointer"
                    />
                  </th>

                  <th className="py-3.5 px-4">
                    Plan / Customer
                  </th>

                  <th className="py-3.5 px-4">
                    Product
                  </th>

                  <th className="py-3.5 px-4">
                    Next delivery
                  </th>

                  <th className="py-3.5 px-4">
                    Cadence
                  </th>

                  <th className="py-3.5 px-4">
                    Status
                  </th>

                  <th className="py-3.5 pr-5 pl-4 text-right">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {filteredPlans.map((subscription) => {
                  const status = getStatus(subscription);

                  return (
                    <tr
                      key={subscription.id}
                      className="hover:bg-[#FAF9F5] transition-colors"
                    >
                      <td className="py-4 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(subscription.id)}
                          onChange={() =>
                            handleSelectRow(subscription.id)
                          }
                          className="w-4 h-4 accent-[#1B4332] cursor-pointer"
                        />
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-semibold text-[#1A4331] text-xs">
                          {String(subscription.id || "").slice(0, 8)}
                        </div>

                        <div className="text-xs text-[#6B7267] mt-0.5">
                          {getCustomerName(subscription)}
                        </div>

                        <div className="text-[10px] text-[#8C9288] mt-0.5">
                          {getPlanName(subscription)}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-xs text-[#2D332C]">
                        {getProductName(subscription)}
                      </td>

                      <td className="py-4 px-4 text-xs text-[#2D332C]">
                        {formatDate(subscription.nextDeliveryDate)}
                      </td>

                      <td className="py-4 px-4 text-xs text-[#2D332C]">
                        {getFrequency(subscription)}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(status)}`}
                        >
                          {getStatusLabel(status)}
                        </span>
                      </td>

                      <td className="py-4 pr-5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            onManagePlan?.(subscription.id)
                          }
                          className="text-xs font-semibold text-[#1A4331] hover:underline"
                        >
                          Manage plan
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredPlans.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="py-8 text-center text-xs text-[#6B7267]"
                    >
                      No matching subscriptions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER */}

          <div className="px-4 py-3 border-t border-[#EFECE4] bg-white text-xs text-[#6B7267]">
            Showing {filteredPlans.length} of {subscriptions.length} records
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
