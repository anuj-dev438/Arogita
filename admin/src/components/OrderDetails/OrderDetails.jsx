
import React, { useEffect, useState } from "react";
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
} from "lucide-react";

import { useParams, useNavigate } from "react-router-dom";
import { getAdminOrderDetails } from "../../services/orderService";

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
  return (
    item.variantName ||
    item.variant?.name ||
    ""
  );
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

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const onBack = () => {
    navigate("/orders");
  };

  useEffect(() => {
    let isMounted = true;

    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAdminOrderDetails(orderId);
        const orderData = getOrderFromResponse(response);

        if (!orderData?.id) {
          throw new Error("Invalid order details received from server.");
        }

        if (isMounted) {
          setOrder(orderData);
        }
      } catch (err) {
        console.error("Order details error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Unable to fetch order details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (orderId) {
      fetchOrderDetails();
    }

    return () => {
      isMounted = false;
    };
  }, [orderId]);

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

          <h2 className="text-xl font-semibold text-[#1A4331]">
            {error ? "Unable to load order" : "Order not found"}
          </h2>

          <p className="text-sm text-[#7A8278] mt-2">
            {error || `No order found with ID: ${orderId}`}
          </p>

          <button
            type="button"
            onClick={onBack}
            className="mt-5 bg-[#1B4332] text-white px-5 py-2.5 rounded-lg text-sm hover:bg-[#143326]"
          >
            Return to Orders
          </button>
        </div>
      </div>
    );
  }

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

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-5 text-left">
          <div>
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 text-sm text-[#647067] hover:text-[#1B4332] mb-4"
            >
              <ArrowLeft size={17} />
              Back to orders
            </button>

            <h1 className="!text-2xl sm:text-3xl font-semibold !mb-1 !text-[#1A4331]">
              Order Details
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Complete information for {order.orderNumber || order.id}
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center px-4 py-2 rounded-full text-xs font-semibold ${
              statusStyles[status] || "bg-gray-100 text-gray-700"
            }`}
          >
            {statusLabel}
          </span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">
            <div className="flex items-center gap-2 text-[#7A8278] text-xs mb-3">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Section */}
          <div className="lg:col-span-2 space-y-6">

            {/* Ordered Products */}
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

              <div className="border-t border-[#EFECE4] px-5 py-4 space-y-2">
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

            {/* Delivery Information */}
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
          </div>

          {/* Right Section */}
          <div className="space-y-6">

            {/* Customer Details */}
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

            {/* Payment Information */}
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

            {/* Order Status */}
            <div className="bg-white border border-[#E6E4DC] rounded-xl p-5">

              <h2 className="font-semibold mb-4">
                Order Status
              </h2>

              <div className="flex items-center gap-3">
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
