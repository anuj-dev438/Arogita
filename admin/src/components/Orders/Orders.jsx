
import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
} from "react";

import {
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Download,
  X,
  Eye,
  Package,
  Truck,
  AlertCircle,
  CheckCircle2,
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

const TO_PACK_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DISPATCH",
];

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

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not scheduled";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const extractOrdersResponse = (response) => {
  const payload = response?.data ?? response;

  const data = payload?.data;

  const orders = Array.isArray(data)
    ? data
    : Array.isArray(data?.orders)
      ? data.orders
      : Array.isArray(payload?.orders)
        ? payload.orders
        : Array.isArray(payload?.items)
          ? payload.items
          : [];

  return {
    orders,
    pagination:
      payload?.pagination ??
      data?.pagination ??
      {},
  };
};

const getOrderItemsSummary = (items = []) => {
  if (!Array.isArray(items) || !items.length) {
    return "No items";
  }

  const names = items.slice(0, 2).map((item) => {
    const name =
      item.productName ||
      item.variant?.product?.name ||
      item.product?.name ||
      item.variantName ||
      item.variant?.name ||
      "Product";

    return `${name} × ${item.quantity ?? 1}`;
  });

  const remaining = items.length - names.length;

  return remaining
    ? `${names.join(", ")} + ${remaining} more`
    : names.join(", ");
};

const normalizeOrder = (order) => {
  const customer = order.customer || {};
  const items = Array.isArray(order.items) ? order.items : [];

  return {
    ...order,
    displayId: order.orderNumber || order.id,
    customerName:
      customer.name ||
      [customer.firstName, customer.lastName].filter(Boolean).join(" ") ||
      "Unknown customer",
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

const escapeCSV = (value) => {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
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

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const commonParams = {
        page: currentPage,
        limit: PAGE_LIMIT,
        sortBy: "createdAt",
        sortOrder: "desc",
      };

      let fetchedOrders = [];
      let paginationData = {};

      if (activeTab === "to_pack") {
        // Backend accepts one status per request.
        // Fetch each packing status and merge the results.
        const responses = await Promise.all(
          TO_PACK_STATUSES.map((status) =>
            getAdminOrders({
              ...commonParams,
              status,
            })
          )
        );

        const results = responses.map(extractOrdersResponse);

        const uniqueOrders = new Map();

        results.forEach((result) => {
          result.orders.forEach((order) => {
            uniqueOrders.set(order.id, order);
          });
        });

        fetchedOrders = [...uniqueOrders.values()].sort(
          (a, b) =>
            new Date(b.createdAt || 0) -
            new Date(a.createdAt || 0)
        );

        paginationData = {
          total: results.reduce(
            (sum, result) =>
              sum + Number(result.pagination.total ?? result.orders.length),
            0
          ),
        };
      } else {
        const params = { ...commonParams };

        if (activeTab === "out_for_delivery") {
          params.status = "OUT_FOR_DELIVERY";
        }

        if (activeTab === "exceptions") {
          params.status = "FAILED";
        }

        const response = await getAdminOrders(params);
        const result = extractOrdersResponse(response);

        fetchedOrders = result.orders;
        paginationData = result.pagination;
      }

      const normalized = fetchedOrders.map(normalizeOrder);

      setOrders(normalized);

      setPagination({
        page: currentPage,
        limit: PAGE_LIMIT,
        total: Number(
          paginationData.total ?? normalized.length
        ),
        totalPages: Number(
          paginationData.totalPages ??
          Math.max(
            1,
            Math.ceil(
              Number(paginationData.total ?? normalized.length) /
                PAGE_LIMIT
            )
          )
        ),
        hasNext: Boolean(paginationData.hasNext),
        hasPrev: Boolean(paginationData.hasPrev),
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

  const stats = useMemo(
    () => [
      {
        label: "Orders on this page",
        count: orders.length,
        icon: Package,
      },
      {
        label: "Out for delivery",
        count: orders.filter(
          (order) => order.status === "OUT_FOR_DELIVERY"
        ).length,
        icon: Truck,
      },
      {
        label: "Exceptions",
        count: orders.filter(
          (order) => order.status === "FAILED"
        ).length,
        icon: AlertCircle,
      },
    ],
    [orders]
  );

  const handleViewOrder = (orderId) => {
    navigate(`/orders/${encodeURIComponent(orderId)}`);
  };

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setCurrentPage(1);
    setSelectedIds([]);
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

  const selectedOrders = orders.filter((order) =>
    selectedIds.includes(order.id)
  );

  const handleExport = () => {
    const data = selectedIds.length ? selectedOrders : filteredOrders;

    if (!data.length) {
      alert("No orders available to export.");
      return;
    }

    if (onExportOrders) {
      onExportOrders(data);
      return;
    }

    const headers = [
      "Order Number",
      "Customer",
      "Phone",
      "Items",
      "Quantity",
      "Delivery Slot",
      "Total",
      "Status",
    ];

    const rows = data.map((order) => [
      order.displayId,
      order.customerName,
      order.customerPhone,
      order.itemsSummary,
      order.itemCount,
      order.deliverySlot,
      order.total,
      order.statusLabel,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `aarogita-orders-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const clearSelection = () => setSelectedIds([]);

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
              Manage orders, packing and delivery exceptions.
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
              <RefreshCw
                className={`w-4 h-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={loading || filteredOrders.length === 0}
              className="inline-flex items-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export {selectedIds.length ? `(${selectedIds.length})` : ""}
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm flex items-center justify-between"
              >
                <div>
                  <div className="text-3xl font-semibold text-[#1A4331] mb-1">
                    {stat.count}
                  </div>
                  <div className="text-xs font-medium text-[#5C635A]">
                    {stat.label}
                  </div>
                </div>

                <div className="w-11 h-11 rounded-xl bg-[#F2F4ED] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[#1B4332]" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative max-w-md mb-5">
          <Search className="w-4 h-4 text-[#8C9288] absolute left-3.5 top-1/2 -translate-y-1/2" />

          <input
            type="text"
            placeholder="Search order, customer or product..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#1B4332]"
          />

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C9288]"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {orderFilterTabs.map((tab) => {
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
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

            <h2 className="text-lg font-medium text-left !text-[#1A4331]">
              Order queue
            </h2>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center gap-3 bg-[#F0F4EC] px-3 py-2 rounded-lg">
              <span className="text-xs font-medium">
                {selectedIds.length} selected
              </span>

              <button
                type="button"
                onClick={handleExport}
                className="text-xs font-semibold underline"
              >
                Export selected
              </button>

              <button
                type="button"
                onClick={clearSelection}
                className="text-xs text-[#6B7267] hover:text-red-600"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Table */}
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
                      className="w-4 h-4 accent-[#1B4332]"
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
                    <td colSpan="7" className="py-12 text-center text-sm text-[#6B7267]">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2" />
                      Loading orders...
                    </td>
                  </tr>
                )}

                {!loading && error && (
                  <tr>
                    <td colSpan="7" className="py-12 text-center">
                      <AlertCircle className="w-7 h-7 text-red-500 mx-auto mb-2" />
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

                {!loading &&
                  !error &&
                  filteredOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FAF9F5] transition-colors"
                    >
                      <td className="py-4 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(order.id)}
                          onChange={() => handleSelectRow(order.id)}
                          className="w-4 h-4 accent-[#1B4332]"
                        />
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-semibold text-[#1A4331] text-xs">
                          {order.displayId}
                        </div>

                        <div className="text-xs text-[#6B7267] mt-1">
                          {order.customerName}
                        </div>

                        {order.customerPhone && (
                          <div className="text-[11px] text-[#8C9288] mt-1">
                            {order.customerPhone}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => handleViewOrder(order.id)}
                          className="text-xs text-left text-[#1B4332] hover:underline max-w-[220px]"
                        >
                          {order.itemsSummary}
                        </button>
                        <div className="text-[11px] text-[#8C9288] mt-1">
                          {order.itemCount} items
                        </div>
                      </td>

                      <td className="py-4 px-4 text-xs text-[#2D332C] whitespace-nowrap">
                        {order.deliverySlot}
                      </td>

                      <td className="py-4 px-4 text-xs font-semibold text-[#2D332C] whitespace-nowrap">
                        {order.total}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap ${
                            statusStyles[order.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {order.statusLabel}
                        </span>
                      </td>

                      <td className="py-4 pr-5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewOrder(order.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A4331] hover:text-[#2D6A4F] hover:underline whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View order
                        </button>
                      </td>
                    </tr>
                  ))}

                {!loading && !error && filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-12 text-center">
                      <Package className="w-8 h-8 text-[#B4B9AE] mx-auto mb-2" />
                      <p className="text-sm font-medium text-[#5C635A]">
                        No matching orders found
                      </p>
                      <p className="text-xs text-[#8C9288] mt-1">
                        Try another filter or search term.
                      </p>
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
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs text-[#5C635A] whitespace-nowrap">
                Page {currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={
                  loading ||
                  (!pagination.hasNext &&
                    currentPage >= pagination.totalPages)
                }
                onClick={() => setCurrentPage((page) => page + 1)}
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-4 text-xs text-[#7A8176]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#3F7651]" />
          Select an order to view its details and manage its status.
        </div>
      </div>
    </div>
  );
};

export default Orders;
