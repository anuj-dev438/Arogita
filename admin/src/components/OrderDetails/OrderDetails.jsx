
import React, { useEffect, useState, useCallback } from "react";

import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  Phone,
  CalendarDays,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  FileText,
  Download,
  Mail,
  ChevronDown,
  History,
  AlertCircle,
  Loader2,
  X,
  Check,
} from "lucide-react";

import { useParams, useNavigate } from "react-router-dom";

import {
  getAdminOrderDetails,
  updateAdminOrderStatus,
  getAdminOrderTimeline,
  sendOrderInvoice,
  downloadOrderInvoice,
} from "../../services/orderService";

// ========================================
// CONSTANTS
// ========================================

const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DISPATCH",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "FAILED",
  "RETURNED",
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
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getOrderFromResponse = (response) => {
  const body = response?.data ?? response;

  return (
    body?.data?.order ||
    body?.data ||
    body?.order ||
    body
  );
};

const getTimelineFromResponse = (response) => {
  const body = response?.data ?? response;

  const data = body?.data ?? body;

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.timeline)) return data.timeline;

  if (Array.isArray(data?.events)) return data.events;

  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const getProductName = (item) => {
  return (
    item.productName ||
    item.variant?.product?.name ||
    item.product?.name ||
    item.variantName ||
    item.variant?.name ||
    "Product"
  );
};

const getVariantName = (item) => {
  return item.variantName || item.variant?.name || "";
};

const getAddressText = (address) => {
  if (!address) return "Delivery address unavailable";

  return [
    address.addressLine1,
    address.addressLine2,
    address.street,
    address.locality,
    address.area,
    address.landmark,
    address.city,
    address.district,
    address.state,
    address.pincode || address.postalCode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ") || "Delivery address unavailable";
};

const getErrorMessage = (error, fallback) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    fallback
  );
};

// ========================================
// COMPONENT
// ========================================

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Status update
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Timeline
  const [timeline, setTimeline] = useState([]);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineError, setTimelineError] = useState("");

  // Invoice
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [sendingInvoice, setSendingInvoice] = useState(false);

  // Feedback
  const [notification, setNotification] = useState(null);

  const showMessage = (type, message) => {
    setNotification({ type, message });
  };

  const clearMessage = () => {
    setNotification(null);
  };

  const onBack = () => {
    navigate("/orders");
  };

  // ========================================
  // FETCH ORDER DETAILS
  // ========================================

  const fetchOrderDetails = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const response = await getAdminOrderDetails(orderId);

      const orderData = getOrderFromResponse(response);

      if (!orderData?.id) {
        throw new Error("Invalid order details received from server.");
      }

      setOrder(orderData);
      setSelectedStatus(orderData.status || "");
    } catch (err) {
      console.error("Order details error:", err);

      setError(
        getErrorMessage(err, "Unable to fetch order details.")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId]);

  // ========================================
  // FETCH ORDER TIMELINE
  // ========================================

  const fetchTimeline = useCallback(async () => {
    try {
      setTimelineLoading(true);
      setTimelineError("");

      const response = await getAdminOrderTimeline(orderId);

      setTimeline(getTimelineFromResponse(response));
    } catch (err) {
      console.error("Order timeline error:", err);

      setTimeline([]);
      setTimelineError(
        getErrorMessage(err, "Unable to load order timeline.")
      );
    } finally {
      setTimelineLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;

    fetchOrderDetails();
    fetchTimeline();
  }, [orderId, fetchOrderDetails, fetchTimeline]);

  // ========================================
  // REFRESH
  // ========================================

  const handleRefresh = async () => {
    setRefreshing(true);

    await Promise.all([
      fetchOrderDetails(false),
      fetchTimeline(),
    ]);
  };

  // ========================================
  // UPDATE ORDER STATUS
  // ========================================

  const handleStatusUpdate = async () => {
    if (!selectedStatus || selectedStatus === order.status) {
      setShowStatusModal(false);
      return;
    }

    try {
      setUpdatingStatus(true);

      await updateAdminOrderStatus(orderId, selectedStatus);

      setShowStatusModal(false);

      showMessage(
        "success",
        `Order status updated to ${statusLabels[selectedStatus] || selectedStatus}.`
      );

      await Promise.all([
        fetchOrderDetails(false),
        fetchTimeline(),
      ]);
    } catch (err) {
      console.error("Status update failed:", err);

      showMessage(
        "error",
        getErrorMessage(err, "Unable to update order status.")
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCancelStatusModal = () => {
    setSelectedStatus(order?.status || "");
    setShowStatusModal(false);
  };

  // ========================================
  // DOWNLOAD INVOICE
  // ========================================

  const handleDownloadInvoice = async () => {
    try {
      setDownloadingInvoice(true);

      const blob = await downloadOrderInvoice(orderId);

      if (!(blob instanceof Blob) || blob.size === 0) {
        throw new Error("Invoice PDF is empty or invalid.");
      }

      if (
        blob.type &&
        !blob.type.includes("pdf") &&
        !blob.type.includes("octet-stream")
      ) {
        throw new Error("Server did not return a valid PDF invoice.");
      }

      const pdfBlob = blob.type
        ? blob
        : new Blob([blob], { type: "application/pdf" });

      const url = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");

      link.href = url;

      const fileName = order?.orderNumber || orderId;

      link.download = `Aarogita-Invoice-${fileName}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      showMessage("success", "Invoice downloaded successfully.");
    } catch (err) {
      console.error("Invoice download error:", err);

      showMessage(
        "error",
        getErrorMessage(err, "Unable to download invoice.")
      );
    } finally {
      setDownloadingInvoice(false);
    }
  };

  // ========================================
  // SEND INVOICE EMAIL
  // ========================================

  const handleSendInvoice = async () => {
    if (!order?.customer?.email) {
      showMessage(
        "error",
        "Customer email address is not available."
      );
      return;
    }

    const confirmed = window.confirm(
      `Send invoice to ${order.customer.email}?`
    );

    if (!confirmed) return;

    try {
      setSendingInvoice(true);

      await sendOrderInvoice(orderId);

      showMessage(
        "success",
        `Invoice sent successfully to ${order.customer.email}.`
      );
    } catch (err) {
      console.error("Invoice email error:", err);

      showMessage(
        "error",
        getErrorMessage(err, "Unable to send invoice email.")
      );
    } finally {
      setSendingInvoice(false);
    }
  };

  // ========================================
  // LOADING / ERROR STATES
  // ========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex flex-col items-center justify-center text-[#1B4332]">
        <RefreshCw className="animate-spin mb-3" size={30} />
        <p className="text-sm">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] p-6 text-[#1B4332]">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm hover:underline"
        >
          <ArrowLeft size={18} />
          Back to orders
        </button>

        <div className="mt-10 bg-white border border-[#E6E4DC] rounded-xl p-8 text-center">
          <Package size={40} className="mx-auto text-[#A1A99E] mb-4" />

          <h2 className="text-xl font-semibold">
            {error ? "Unable to load order" : "Order not found"}
          </h2>

          <p className="text-sm text-[#7A8278] mt-2">
            {error || `No order found with ID: ${orderId}`}
          </p>

          <button
            type="button"
            onClick={() => fetchOrderDetails()}
            className="mt-5 bg-[#1B4332] text-white px-5 py-2.5 rounded-lg text-sm"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  // ========================================
  // ORDER DATA
  // ========================================

  const customer = order.customer || {};
  const address = order.address || {};
  const items = Array.isArray(order.items) ? order.items : [];

  const payment =
    order.payment ||
    (Array.isArray(order.payments)
      ? order.payments.find((item) => item.status === "SUCCESS") ||
        order.payments[0]
      : null);

  const deliveryJob = order.deliveryJob || {};
  const deliveryPartner = deliveryJob.deliveryPartner || {};

  const status = order.status;

  const statusLabel = statusLabels[status] || status || "Unknown";

  const StatusIcon =
    status === "FAILED" || status === "CANCELLED"
      ? XCircle
      : status === "DELIVERED"
        ? CheckCircle2
        : Clock3;

  const totalAmount = formatCurrency(order.totalAmount);

  const addressText = getAddressText(address);

  const paymentStatus = payment?.status || "Not available";

  const paymentMethod =
    payment?.method ||
    order.paymentMethod ||
    "Not available";

  const paymentStatusStyle =
    paymentStatus === "SUCCESS"
      ? "text-green-700"
      : paymentStatus === "FAILED"
        ? "text-red-600"
        : "text-amber-700";

  return (
    <div className="min-h-screen bg-[#FCFBF7] p-4 sm:p-6 lg:p-8 text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* ================================== */}
        {/* NOTIFICATION */}
        {/* ================================== */}

        {notification && (
          <div
            className={`mb-5 p-4 rounded-xl border flex items-start gap-3 ${
              notification.type === "success"
                ? "bg-[#EAF5EC] border-[#C6E4CC] text-[#1D6337]"
                : "bg-[#FBEAEA] border-[#F1CACA] text-[#B83232]"
            }`}
          >
            {notification.type === "success" ? (
              <CheckCircle2 size={19} />
            ) : (
              <AlertCircle size={19} />
            )}

            <p className="text-sm flex-1">
              {notification.message}
            </p>

            <button type="button" onClick={clearMessage}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* ================================== */}
        {/* HEADER */}
        {/* ================================== */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-5">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 text-sm text-[#647067] text-left hover:text-[#1B4332] mb-4"
            >
              <ArrowLeft size={17} />
              Back to orders
            </button>

            <h1 className="!text-2xl sm:text-3xl font-semibold !mb-1 !text-[#1A4331]">
              Order Details
            </h1>

            <p className="text-sm !text-[#6B7267] mt-1">
              Complete information for {order.orderNumber || order.id}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2.5 bg-white border border-[#E2E0D8] rounded-lg hover:bg-[#F5F4EE] disabled:opacity-50"
              title="Refresh order"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>

            <span
              className={`inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold ${
                statusStyles[status] || "bg-gray-100 text-gray-700"
              }`}
            >
              {statusLabel}
            </span>
          </div>
        </div>

        {/* ================================== */}
        {/* SUMMARY CARDS */}
        {/* ================================== */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">
            <div className="flex items-center gap-2 !text-[#7A8278] text-xs mb-3">
              <Package size={16} />
              ORDER ID
            </div>

            <p className="font-semibold">
              {order.orderNumber || order.id}
            </p>
          </div>

          <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">
            <div className="flex items-center gap-2 text-[#7A8278] text-xs mb-3">
              <CalendarDays size={16} />
              DELIVERY SLOT
            </div>

            <p className="font-semibold">
              {formatDate(order.scheduledFor)}
            </p>
          </div>

          <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">
            <div className="flex items-center gap-2 text-[#7A8278] text-xs mb-3">
              <CreditCard size={16} />
              ORDER TOTAL
            </div>

            <p className="text-xl font-semibold">
              {totalAmount}
            </p>
          </div>
        </div>

        {/* ================================== */}
        {/* INVOICE ACTIONS */}
        {/* ================================== */}

        <div className="bg-white border border-[#E6E4DC] rounded-xl p-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#F1F3EB] flex items-center justify-center">
                <FileText size={22} className="text-[#1B4332]" />
              </div>

              <div>
                <h2 className="font-semibold text-sm">
                  Order Invoice
                </h2>

                <p className="text-xs text-[#7A8278] mt-1">
                  Download or email the customer's PDF tax invoice.
                </p>

                {customer.email && (
                  <p className="text-xs text-[#1B4332] mt-1">
                    {customer.email}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadInvoice}
                disabled={downloadingInvoice}
                className="inline-flex items-center justify-center gap-2 border border-[#1B4332] text-[#1B4332] hover:bg-[#F2F4ED] px-4 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-50"
              >
                {downloadingInvoice ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Download size={15} />
                )}

                {downloadingInvoice ? "Downloading..." : "Download PDF"}
              </button>

              <button
                type="button"
                onClick={handleSendInvoice}
                disabled={sendingInvoice || !customer.email}
                className="inline-flex items-center justify-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white px-4 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-50"
              >
                {sendingInvoice ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Mail size={15} />
                )}

                {sendingInvoice ? "Sending..." : "Send Invoice"}
              </button>
            </div>
          </div>
        </div>

        {/* ================================== */}
        {/* MAIN CONTENT */}
        {/* ================================== */}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT SECTION */}
          <div className="lg:col-span-2 space-y-6">

            {/* ORDERED PRODUCTS */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden">

              <div className="p-5 border-b border-[#EFECE4]">
                <h2 className="font-semibold">
                  Ordered Products
                </h2>

                <p className="text-xs text-[#7A8278] mt-1">
                  {items.length} product types in this order
                </p>
              </div>

              <div className="divide-y divide-[#EFECE4]">
                {items.map((item, index) => (
                  <div
                    key={item.id || item.variantId || index}
                    className="p-5 flex items-start gap-3"
                  >
                    <div className="w-12 h-12 rounded-lg bg-[#EAF2EB] flex items-center justify-center shrink-0">
                      <Package
                        size={22}
                        className="text-[#1B4332]"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">
                        {getProductName(item)}
                      </p>

                      {getVariantName(item) && (
                        <p className="text-xs text-[#7A8278] mt-1">
                          {getVariantName(item)}
                        </p>
                      )}

                      <p className="text-xs text-[#7A8278] mt-1">
                        Quantity: {item.quantity ?? 0}
                      </p>

                      <p className="text-xs text-[#7A8278] mt-1">
                        Unit price: {formatCurrency(item.unitPrice)}
                      </p>
                    </div>

                    <p className="text-sm font-semibold whitespace-nowrap">
                      {formatCurrency(
                        item.lineTotal ??
                          Number(item.unitPrice || 0) *
                            Number(item.quantity || 0)
                      )}
                    </p>
                  </div>
                ))}

                {items.length === 0 && (
                  <p className="p-5 text-sm text-[#7A8278]">
                    No product information available.
                  </p>
                )}
              </div>

              {/* PRICE BREAKDOWN */}

              <div className="border-t border-[#EFECE4] px-5 py-4 space-y-3">

                <div className="flex justify-between text-sm">
                  <span className="text-[#7A8278]">Subtotal</span>
                  <span>{formatCurrency(order.subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-[#7A8278]">Tax</span>
                  <span>{formatCurrency(order.taxAmount)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-[#7A8278]">Delivery fee</span>
                  <span>{formatCurrency(order.deliveryFee)}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-[#7A8278]">Discount</span>
                  <span>{formatCurrency(order.discountAmount)}</span>
                </div>

                <div className="flex justify-between text-sm pt-3 border-t border-[#EFECE4]">
                  <span className="font-semibold">Order Total</span>
                  <span className="font-semibold">{totalAmount}</span>
                </div>
              </div>
            </div>

            {/* DELIVERY INFORMATION */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <div className="flex items-center gap-2 mb-5">
                <Truck size={18} />
                <h2 className="font-semibold">
                  Delivery Information
                </h2>
              </div>

              <div className="flex items-start gap-3">
                <MapPin
                  size={18}
                  className="text-[#64816B] mt-0.5"
                />

                <div>
                  <p className="text-sm font-medium">
                    Delivery Address
                  </p>

                  <p className="text-xs text-[#7A8278] mt-1 leading-5">
                    {addressText}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 mt-5">
                <Clock3
                  size={18}
                  className="text-[#64816B] mt-0.5"
                />

                <div>
                  <p className="text-sm font-medium">
                    Scheduled Delivery
                  </p>

                  <p className="text-xs text-[#7A8278] mt-1">
                    {formatDate(order.scheduledFor)}
                  </p>
                </div>
              </div>

              {deliveryPartner.id && (
                <div className="flex items-start gap-3 mt-5">
                  <Truck
                    size={18}
                    className="text-[#64816B] mt-0.5"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      Delivery Partner
                    </p>

                    <p className="text-xs text-[#7A8278] mt-1">
                      {deliveryPartner.name || "Partner assigned"}
                    </p>

                    {deliveryPartner.phone && (
                      <p className="text-xs text-[#7A8278] mt-1">
                        {deliveryPartner.phone}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ================================== */}
            {/* ORDER TIMELINE */}
            {/* ================================== */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <History size={19} />
                  <h2 className="font-semibold">
                    Order Timeline
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={fetchTimeline}
                  disabled={timelineLoading}
                  className="text-xs text-[#1B4332] hover:underline flex items-center gap-1"
                >
                  <RefreshCw
                    size={13}
                    className={timelineLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {timelineLoading ? (
                <div className="py-8 text-center text-sm text-[#7A8278]">
                  <Loader2 className="animate-spin mx-auto mb-2" size={22} />
                  Loading order timeline...
                </div>
              ) : timelineError ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-red-600">
                    {timelineError}
                  </p>

                  <button
                    type="button"
                    onClick={fetchTimeline}
                    className="mt-2 text-xs underline"
                  >
                    Try again
                  </button>
                </div>
              ) : timeline.length > 0 ? (
                <div className="space-y-5">
                  {timeline.map((event, index) => {
                    const eventStatus =
                      event.status ||
                      event.toStatus ||
                      event.action ||
                      event.type ||
                      "Order update";

                    const eventLabel =
                      statusLabels[eventStatus] ||
                      event.title ||
                      eventStatus.replaceAll("_", " ");

                    return (
                      <div
                        key={event.id || index}
                        className="relative flex gap-3"
                      >
                        <div className="relative flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-[#EAF2EB] flex items-center justify-center shrink-0">
                            <CheckCircle2
                              size={16}
                              className="text-[#1B633C]"
                            />
                          </div>

                          {index !== timeline.length - 1 && (
                            <div className="w-px flex-1 bg-[#DDE6DC] min-h-7" />
                          )}
                        </div>

                        <div className="pb-3 flex-1">
                          <p className="text-sm font-semibold">
                            {eventLabel}
                          </p>

                          {(event.description ||
                            event.note ||
                            event.message) && (
                            <p className="text-xs text-[#7A8278] mt-1">
                              {event.description ||
                                event.note ||
                                event.message}
                            </p>
                          )}

                          <p className="text-[11px] text-[#92988E] mt-1">
                            {formatDate(
                              event.createdAt ||
                                event.timestamp ||
                                event.updatedAt
                            )}
                          </p>

                          {event.changedBy && (
                            <p className="text-[11px] text-[#92988E] mt-1">
                              Updated by: {event.changedBy.name || event.changedBy}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <Clock3
                    size={30}
                    className="mx-auto text-[#B4B9AE] mb-2"
                  />

                  <p className="text-sm text-[#7A8278]">
                    No timeline events available.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SECTION */}
          <div className="space-y-6">

            {/* CUSTOMER DETAILS */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <div className="flex items-center gap-2 mb-5">
                <User size={18} />
                <h2 className="font-semibold">
                  Customer Details
                </h2>
              </div>

              <p className="text-sm font-semibold">
                {customer.name || "Customer unavailable"}
              </p>

              <div className="flex items-center gap-2 mt-4 text-xs text-[#7A8278]">
                <Phone size={15} />
                {customer.phone || "Phone number unavailable"}
              </div>

              {customer.email && (
                <p className="text-xs text-[#7A8278] mt-3">
                  {customer.email}
                </p>
              )}
            </div>

            {/* PAYMENT INFORMATION */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <div className="flex items-center gap-2 mb-5">
                <CreditCard size={18} />
                <h2 className="font-semibold">
                  Payment Information
                </h2>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-[#7A8278]">
                  Total Amount
                </span>

                <span className="font-semibold">
                  {totalAmount}
                </span>
              </div>

              <div className="mt-4">
                <p className="text-xs text-[#7A8278]">
                  Payment Method
                </p>

                <p className="text-sm font-medium mt-1">
                  {paymentMethod}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-[#EFECE4]">
                <p className="text-xs text-[#7A8278]">
                  Payment Status
                </p>

                <p className={`text-sm font-medium mt-1 ${paymentStatusStyle}`}>
                  {paymentStatus}
                </p>
              </div>

              {payment?.transactionId && (
                <div className="mt-4">
                  <p className="text-xs text-[#7A8278]">
                    Transaction ID
                  </p>

                  <p className="text-xs font-medium mt-1 break-all">
                    {payment.transactionId}
                  </p>
                </div>
              )}
            </div>

            {/* ================================== */}
            {/* UPDATE ORDER STATUS */}
            {/* ================================== */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <div className="flex items-center gap-2 mb-5">
                <RefreshCw size={18} />
                <h2 className="font-semibold">
                  Manage Order Status
                </h2>
              </div>

              <label className="block text-xs font-medium text-[#6B7267] mb-2">
                Current Status
              </label>

              <div
                className={`inline-flex px-3 py-2 rounded-lg text-xs font-semibold mb-5 ${
                  statusStyles[status] || "bg-gray-100 text-gray-700"
                }`}
              >
                {statusLabel}
              </div>

              <label
                htmlFor="orderStatus"
                className="block text-xs font-medium text-[#6B7267] mb-2"
              >
                Change Order Status
              </label>

              <div className="relative">
                <select
                  id="orderStatus"
                  value={selectedStatus}
                  onChange={(event) =>
                    setSelectedStatus(event.target.value)
                  }
                  className="w-full appearance-none bg-white border border-[#E2E0D8] rounded-lg px-3 py-3 pr-9 text-sm focus:outline-none focus:border-[#1B4332]"
                >
                  {ORDER_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {statusLabels[item]}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>

              <button
                type="button"
                disabled={
                  selectedStatus === status ||
                  updatingStatus
                }
                onClick={() => setShowStatusModal(true)}
                className="w-full mt-4 bg-[#1B4332] hover:bg-[#143326] text-white py-3 rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Update Order Status
              </button>

              <p className="text-[11px] text-[#92988E] mt-3 leading-5">
                Status updates are saved to the backend and reflected in the order timeline.
              </p>
            </div>

            {/* ORDER INFORMATION */}

            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <h2 className="font-semibold mb-4">
                Order Information
              </h2>

              <div className="flex items-start gap-3">
                <StatusIcon
                  size={20}
                  className={
                    status === "FAILED" || status === "CANCELLED"
                      ? "text-red-600"
                      : status === "DELIVERED"
                        ? "text-green-700"
                        : "text-amber-600"
                  }
                />

                <div>
                  <p className="text-sm font-medium">
                    {statusLabel}
                  </p>

                  <p className="text-xs text-[#7A8278] mt-1">
                    Current order status
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#EFECE4]">
                <p className="text-xs text-[#7A8278]">
                  Order placed
                </p>

                <p className="text-sm font-medium mt-1">
                  {formatDate(order.createdAt)}
                </p>
              </div>

              {order.deliveredAt && (
                <div className="mt-4">
                  <p className="text-xs text-[#7A8278]">
                    Delivered at
                  </p>

                  <p className="text-sm font-medium mt-1">
                    {formatDate(order.deliveredAt)}
                  </p>
                </div>
              )}

              {order.updatedAt && (
                <div className="mt-4">
                  <p className="text-xs text-[#7A8278]">
                    Last updated
                  </p>

                  <p className="text-sm font-medium mt-1">
                    {formatDate(order.updatedAt)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================================== */}
      {/* STATUS CONFIRMATION MODAL */}
      {/* ================================== */}

      {showStatusModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">

            <div className="p-5 border-b border-[#EFECE4] flex items-center justify-between">
              <h2 className="font-semibold text-lg text-[#1B4332]">
                Confirm Status Update
              </h2>

              <button
                type="button"
                onClick={handleCancelStatusModal}
                disabled={updatingStatus}
                className="text-[#7A8278] hover:text-red-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              <p className="text-sm text-[#6B7267] leading-6">
                Are you sure you want to change this order status?
              </p>

              <div className="bg-[#F5F4EE] rounded-xl p-4 mt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#7A8278]">
                    Current status
                  </span>

                  <span className="text-xs font-semibold">
                    {statusLabels[status] || status}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#7A8278]">
                    New status
                  </span>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      statusStyles[selectedStatus] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {statusLabels[selectedStatus] || selectedStatus}
                  </span>
                </div>
              </div>

              {(selectedStatus === "CANCELLED" ||
                selectedStatus === "FAILED") && (
                <div className="flex items-start gap-2 mt-4 text-xs text-[#A86A14] bg-[#FBF0D9] rounded-lg p-3">
                  <AlertCircle size={16} className="shrink-0" />
                  Please verify this action carefully. It may affect delivery and customer notifications.
                </div>
              )}
            </div>

            <div className="p-5 border-t border-[#EFECE4] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelStatusModal}
                disabled={updatingStatus}
                className="px-4 py-2.5 rounded-lg border border-[#E2E0D8] text-sm font-medium hover:bg-[#F5F4EE] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleStatusUpdate}
                disabled={updatingStatus}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] disabled:opacity-50"
              >
                {updatingStatus ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    Confirm Update
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
