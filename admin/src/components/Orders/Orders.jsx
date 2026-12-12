
import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Search,
  ListFilter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getAdminOrders } from "../../services/orderService";

const PAGE_LIMIT = 20;

const orderFilterTabs = [
  { id: "all", label: "All orders" },
  { id: "to_pack", label: "To pack" },
  { id: "out_for_delivery", label: "Out for delivery" },
  { id: "exceptions", label: "Exceptions" },
];

const statusLabels = {
  DRAFT: "Draft",
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY_FOR_DISPATCH: "Ready for dispatch",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  FAILED: "Failed",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

const statusStyles = {
  DRAFT: "bg-gray-100 text-gray-700",
  PLACED: "bg-[#FBF0D9] text-[#A86A14]",
  CONFIRMED: "bg-[#FBF0D9] text-[#A86A14]",
  PROCESSING: "bg-[#FBF0D9] text-[#A86A14]",
  READY_FOR_DISPATCH: "bg-[#FBF0D9] text-[#A86A14]",
  OUT_FOR_DELIVERY: "bg-[#F3F2EC] text-[#4E594C]",
  DELIVERED: "bg-[#E5F2E8] text-[#1D4E35]",
  FAILED: "bg-[#FBEAEA] text-[#B83232]",
  CANCELLED: "bg-[#FBEAEA] text-[#B83232]",
  RETURNED: "bg-[#FBEAEA] text-[#B83232]",
};

const formatCurrency = (amount) => {
  const value = Number(amount ?? 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
};

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not scheduled";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Handles common paginated response structures
const extractOrdersResponse = (response) => {
  const payload = response?.data ?? response;

  const orders =
    Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload?.data?.orders)
        ? payload.data.orders
        : Array.isArray(payload?.orders)
          ? payload.orders
          : Array.isArray(payload?.items)
            ? payload.items
            : [];

  const pagination =
    payload?.pagination ??
    payload?.data?.pagination ??
    {};

  return {
    orders,
    pagination,
  };
};

const getOrderItemsSummary = (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    return "No items";
  }

  const firstItems = items.slice(0, 2).map((item) => {
    const productName =
      item.productName ||
      item.variant?.product?.name ||
      item.product?.name ||
      item.variantName ||
      item.variant?.name ||
      "Product";

    return `${productName} × ${item.quantity ?? 1}`;
  });

  const remaining = items.length - firstItems.length;

  return remaining > 0
    ? `${firstItems.join(", ")} + ${remaining} more`
    : firstItems.join(", ");
};

const normalizeOrder = (order) => {
  const customer = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];

  return {
    ...order,
    displayId: order.orderNumber || order.id,
    customerName: customer.name || "Unknown customer",
    customerPhone: customer.phone || "",
    itemsSummary: getOrderItemsSummary(items),
    itemCount: items.reduce(
      (total, item) => total + Number(item.quantity || 0),
      0
    ),
    deliverySlot: formatDate(order.scheduledFor),
    total: formatCurrency(order.totalAmount),
    statusLabel: statusLabels[order.status] || order.status || "Unknown",
  };
};

const Orders = ({ onExportOrders }) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getStatusFilter = () => {
    switch (activeTab) {
      case "to_pack":
        return ["PLACED", "CONFIRMED", "PROCESSING", "READY_FOR_DISPATCH"];

      case "out_for_delivery":
        return ["OUT_FOR_DELIVERY"];

      case "exceptions":
        return ["FAILED"];

      default:
        return [];
    }
  };

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const statuses = getStatusFilter();

      // Backend schema accepts one status at a time.
      // Fetch the first status when a tab has multiple statuses.
      const params = {
        page: currentPage,
        limit: PAGE_LIMIT,
        sortBy: "createdAt",
        sortOrder: "desc",
      };

      if (statuses.length === 1) {
        params.status = statuses[0];
      }

      const response = await getAdminOrders(params);
      const result = extractOrdersResponse(response);

      let fetchedOrders = result.orders.map(normalizeOrder);

      // The "To pack" tab includes multiple backend statuses.
      // Since the backend accepts only one status per request,
      // this currently shows the first status selected above.
      setOrders(fetchedOrders);

      setPagination({
        page: Number(result.pagination.page || currentPage),
        limit: Number(result.pagination.limit || PAGE_LIMIT),
        total: Number(result.pagination.total ?? fetchedOrders.length),
        totalPages: Number(result.pagination.totalPages || 1),
        hasNext: Boolean(result.pagination.hasNext),
        hasPrev: Boolean(result.pagination.hasPrev),
      });

      setSelectedIds([]);
    } catch (err) {
      console.error("Orders fetch failed:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Unable to load orders."
      );

      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, activeTab]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [activeTab]);

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return orders;

    return orders.filter((order) => {
      return (
        String(order.displayId).toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerPhone.toLowerCase().includes(query) ||
        order.itemsSummary.toLowerCase().includes(query)
      );
    });
  }, [orders, searchQuery]);

  const stats = useMemo(() => {
    return [
      {
        id: 1,
        label: "Orders on this page",
        count: orders.length,
      },
      {
        id: 2,
        label: "Out for delivery",
        count: orders.filter(
          (order) => order.status === "OUT_FOR_DELIVERY"
        ).length,
      },
      {
        id: 3,
        label: "Exceptions",
        count: orders.filter(
          (order) => order.status === "FAILED"
        ).length,
      },
    ];
  }, [orders]);

  const handleViewOrder = (orderId) => {
    navigate(`/orders/${encodeURIComponent(orderId)}`);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCurrentPage(1);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedIds((previous) => [
        ...new Set([
          ...previous,
          ...filteredOrders.map((order) => order.id),
        ]),
      ]);
    } else {
      const visibleIds = filteredOrders.map((order) => order.id);

      setSelectedIds((previous) =>
        previous.filter((id) => !visibleIds.includes(id))
      );
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const allVisibleSelected =
    filteredOrders.length > 0 &&
    filteredOrders.every((order) => selectedIds.includes(order.id));

  const handleExport = () => {
    if (onExportOrders) {
      onExportOrders(filteredOrders);
    } else {
      alert("Export functionality is not connected yet.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF7] p-0 font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7 text-left">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight !mb-1 !text-[#1A4331]">
              Orders
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Track orders, packing and delivery exceptions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="bg-white border border-[#E2E0D8] text-[#1A4331] p-2.5 rounded-lg hover:bg-[#F5F4EE] disabled:opacity-50"
              title="Refresh orders"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              Export orders
            </button>
          </div>
        </div>

        {/* Stats */}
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

        {/* Search */}
        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C9288] absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              placeholder="Search order, customer or product"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm text-[#1A4331] placeholder-[#8C9288] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            type="button"
            title="Filter"
            className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] p-2.5 rounded-lg"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {orderFilterTabs.map((tab) => {
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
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

            <h2 className="text-lg font-medium text-left text-[#1A4331]">
              Order queue
            </h2>
          </div>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            className="self-start sm:self-end inline-flex items-center gap-2 bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-xs font-medium px-3.5 py-2 rounded-lg disabled:opacity-50"
          >
            <ChevronDown className="w-3.5 h-3.5" />
            Bulk actions
            {selectedIds.length > 0 ? ` (${selectedIds.length})` : ""}
          </button>
        </div>

        {/* Orders Table */}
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

                  <th className="py-3.5 px-4">Order / Customer</th>
                  <th className="py-3.5 px-4">Items</th>
                  <th className="py-3.5 px-4">Delivery slot</th>
                  <th className="py-3.5 px-4">Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 pr-5 pl-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {loading && (
                  <tr>
                    <td colSpan="7" className="py-10 text-center text-sm text-[#6B7267]">
                      Loading orders from server...
                    </td>
                  </tr>
                )}

                {!loading && error && (
                  <tr>
                    <td colSpan="7" className="py-10 text-center">
                      <p className="text-sm text-red-600 mb-3">{error}</p>
                      <button
                        type="button"
                        onClick={fetchOrders}
                        className="text-sm font-semibold text-[#1B4332] underline"
                      >
                        Try again
                      </button>
                    </td>
                  </tr>
                )}

                {!loading && !error && filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#FAF9F5] transition-colors"
                  >
                    <td className="py-4 pl-4 pr-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order.id)}
                        onChange={() => handleSelectRow(order.id)}
                        className="w-4 h-4 accent-[#1B4332] cursor-pointer"
                      />
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-semibold text-[#1A4331] text-xs">
                        {order.displayId}
                      </div>

                      <div className="text-xs text-[#6B7267] mt-0.5">
                        {order.customerName}
                      </div>

                      {order.customerPhone && (
                        <div className="text-[11px] text-[#8C9288] mt-0.5">
                          {order.customerPhone}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <button
                        type="button"
                        onClick={() => handleViewOrder(order.id)}
                        className="text-xs text-left text-[#1B4332] hover:text-[#2D6A4F] hover:underline"
                      >
                        {order.itemsSummary}
                      </button>
                    </td>

                    <td className="py-4 px-4 text-xs text-[#2D332C]">
                      {order.deliverySlot}
                    </td>

                    <td className="py-4 px-4 text-xs font-medium text-[#2D332C]">
                      {order.total}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          statusStyles[order.status] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {order.statusLabel}
                      </span>
                    </td>

                    <td className="py-4 pr-5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleViewOrder(order.id)}
                        className="text-xs font-semibold text-[#1A4331] hover:underline"
                      >
                        View order
                      </button>
                    </td>
                  </tr>
                ))}

                {!loading && !error && filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-xs text-[#6B7267]">
                      No matching orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-[#EFECE4] bg-white flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-[#6B7267]">
              Showing {filteredOrders.length} records on this page
              {" · "}
              Total orders: {pagination.total}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={currentPage <= 1 || loading}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs text-[#5C635A]">
                Page {currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={
                  loading ||
                  (!pagination.hasNext && currentPage >= pagination.totalPages)
                }
                onClick={() => setCurrentPage((page) => page + 1)}
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Orders;
