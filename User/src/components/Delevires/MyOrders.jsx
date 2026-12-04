
import React, { useEffect, useState } from "react";
import { footerData } from "../../Data/data1";
import { getMyOrders } from "../../services/orderService";

const MyOrders = () => {
  const [ordersData, setOrdersData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMyOrders();
  }, []);

  const fetchMyOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyOrders({
  page: 1,
  limit: 5,
  tab: "ALL",
});

setOrdersData(response);

} catch (err) {
  console.error("My Orders API Error:", err);

  setError(
    err.message || "Unable to load your orders. Please try again."
  );
} finally {
  setLoading(false);
}}

  // Backend data
  const activeTracker = ordersData?.activeTracker;
  const recentOrders = ordersData?.orders || [];
  const counts = ordersData?.counts;

  // Format amount
  const formatAmount = (amount) => {
    return `₹${Number(amount || 0).toFixed(2)}`;
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">

      <div className="max-w-6xl mx-auto w-full sm:px-4 px-2 py-8 flex-grow">

        {/* Header */}
        <div className="mb-8 text-left">
          <h1
            style={{ color: "#1b462e" }}
            className="!text-[#1b462e] !text-3xl !font-bold !opacity-100 !mb-1"
          >
            My Orders
          </h1>

          <p className="text-sm text-gray-500 !mt-0">
            Track your order and revisit recent purchases.
          </p>
        </div>

        {/* Order Counts */}
        {counts && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { label: "Total Orders", value: counts.total },
              { label: "Active Orders", value: counts.active },
              { label: "One-Time", value: counts.oneTime },
              { label: "Subscriptions", value: counts.subscription },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white border border-gray-200 rounded-xl p-4"
              >
                <p className="text-xs text-gray-500">{item.label}</p>
                <h3 className="text-xl font-bold text-[#1b462e] mt-1">
                  {item.value}
                </h3>
              </div>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl p-10 text-center border">
            <div className="w-8 h-8 border-4 border-[#2e6b52] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-sm text-gray-500">
              Loading your orders...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-white rounded-2xl p-8 text-center border border-red-200">
            <p className="text-red-600 mb-4">{error}</p>

            <button
              onClick={fetchMyOrders}
              className="bg-[#1b462e] text-white px-5 py-2 rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Content */}
        {!loading && !error && ordersData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left Column: Active Order Tracker */}
            <div className="lg:col-span-2">

              <div className="bg-white rounded-2xl p-4 md:p-6 border border-gray-200 shadow-sm">

                <div className="mb-8 text-left">
                  <h2 className="text-lg font-bold !text-[#1b462e] mb-1">
                    Order Tracker
                  </h2>

                  {activeTracker ? (
                    <p className="text-xs text-gray-500">
                      Order #{activeTracker.orderNumber}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500">
                      No active order
                    </p>
                  )}
                </div>

                {activeTracker ? (
                  <>
                    {/* Progress Bar */}
                    <div className="relative mb-10 px-2">

                      {/* Background Line */}
                      <div className="absolute top-2 left-4 right-4 h-1 bg-gray-200 z-0 rounded-full"></div>

                      {/* Active Progress Line */}
                      <div
                        className="absolute top-2 left-4 h-1 bg-[#2e6b52] z-0 rounded-full transition-all duration-300"
                        style={{
                          width: `calc(${
                            (activeTracker.currentStepIndex /
                              (activeTracker.stepper.length - 1)) *
                            100
                          }% - 16px)`,
                        }}
                      ></div>

                      {/* Steps */}
                      <div className="relative z-10 flex justify-between">

                        {activeTracker.stepper.map((step, index) => {
                          const isActive = step.isCompleted;
                          const isCurrent = step.isCurrent;

                          return (
                            <div
                              key={step.step}
                              className="flex flex-col items-center"
                            >
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
                                  isActive
                                    ? "bg-[#2e6b52] border-[#2e6b52]"
                                    : "bg-gray-200 border-gray-200"
                                }`}
                              >
                                {isActive && (
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                              </div>

                              <span
                                className={`text-xs mt-3 font-medium text-center ${
                                  isCurrent
                                    ? "text-gray-900"
                                    : "text-gray-500"
                                }`}
                              >
                                {step.label}
                              </span>

                              {step.timestamp && (
                                <span className="text-[10px] text-gray-400 mt-1">
                                  {formatDate(step.timestamp)}
                                </span>
                              )}
                            </div>
                          );
                        })}

                      </div>
                    </div>

                    {/* Status Box */}
                    <div className="bg-[#e8f0e9] rounded-xl p-5 text-center mb-6">

                      <h3 className="text-xl font-bold text-[#1b462e] mb-1">
                        {activeTracker.statusPill}
                      </h3>

                      <p className="text-sm text-gray-600 font-medium">
                        {activeTracker.statusDescription}
                      </p>

                      <p className="text-xs text-gray-500 mt-2">
                        Scheduled Delivery:{" "}
                        {formatDate(activeTracker.scheduledDelivery?.date)}
                      </p>

                    </div>

                    {/* Delivery Details */}
                    <div className="text-sm text-gray-600 space-y-3 px-1 text-left">

                      <p>
                        <span className="font-semibold text-gray-800">
                          Delivery Partner:
                        </span>{" "}
                        {activeTracker.deliveryPartner?.name || "Not assigned yet"}
                      </p>

                      {activeTracker.deliveryPartner?.phone && (
                        <p>
                          <span className="font-semibold text-gray-800">
                            Contact:
                          </span>{" "}
                          {activeTracker.deliveryPartner.phone}
                        </p>
                      )}

                      <p>
                        <span className="font-semibold text-gray-800">
                          Delivery Address:
                        </span>{" "}
                        {activeTracker.destinationAddress?.fullAddress ||
                          "Address unavailable"}
                      </p>

                      <p>
                        <span className="font-semibold text-gray-800">
                          Payment:
                        </span>{" "}
                        {activeTracker.paymentMethod}
                      </p>

                      <p>
                        <span className="font-semibold text-gray-800">
                          Total Amount:
                        </span>{" "}
                        {formatAmount(activeTracker.totalAmount)}
                      </p>

                    </div>

                    {/* Order Items */}
                    <div className="border-t mt-5 pt-4">

                      <h3 className="font-semibold text-[#1b462e] mb-3">
                        Ordered Items
                      </h3>

                      <div className="space-y-3">
                        {activeTracker.items?.map((item, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center text-sm"
                          >
                            <div>
                              <p className="font-medium text-gray-800">
                                {item.productName}
                              </p>

                              <p className="text-xs text-gray-500">
                                {item.variantName} × {item.quantity}
                              </p>
                            </div>

                            <p className="font-semibold">
                              {formatAmount(item.lineTotal)}
                            </p>
                          </div>
                        ))}
                      </div>

                    </div>

                  </>
                ) : (
                  <div className="py-12 text-center">

                    <div className="text-4xl mb-3">🥛</div>

                    <h3 className="text-lg font-semibold text-[#1b462e]">
                      No Active Orders
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      Your active order tracking will appear here.
                    </p>

                  </div>
                )}

              </div>
            </div>

            {/* Right Column: Recent Orders */}
            <div className="lg:col-span-1">

              <h2 className="text-lg !text-[#1b462e] font-bold  mb-4 px-1">
                Recent Orders
              </h2>

              <div className="space-y-3">

                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white rounded-xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
                    >

                      <div className="flex justify-between items-start gap-3">

                        <div>
                          <h3 className="font-semibold text-gray-800 text-sm mb-1">
                            #{order.orderNumber}
                          </h3>

                          <p className="text-xs text-gray-400">
                            {order.itemsSummary || "Order"}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            {formatDate(order.placedAt)}
                          </p>
                        </div>

                        <div className="text-right">

                          <p className="font-bold text-gray-900">
                            {formatAmount(order.totalAmount)}
                          </p>

                          <span
                            className="inline-block mt-2 text-[10px] font-semibold px-2 py-1 rounded-full"
                            style={{
                              color: order.statusBadge?.color || "#1b462e",
                              backgroundColor: "#e8f0e9",
                            }}
                          >
                            {order.statusBadge?.label || order.status}
                          </span>

                        </div>

                      </div>

                      <div className="border-t mt-3 pt-3 flex justify-between text-xs text-gray-500">
                        <span>
                          {order.itemCount} Items
                        </span>

                        <span>
                          {order.isSubscription
                            ? "Subscription"
                            : "One-Time Order"}
                        </span>
                      </div>

                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-xl p-6 border text-center">
                    <p className="text-sm text-gray-500">
                      No orders found.
                    </p>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6 bg-[#fcfaf4]">

        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">

          <div className="mb-4 md:mb-0">
            <span className="font-semibold text-gray-700">
              {footerData.brand}
            </span>{" "}
            - {footerData.tagline}
          </div>

          <div className="flex space-x-4">
            {footerData.links.map((link, index) => (
              <React.Fragment key={index}>
                <a href="#" className="hover:text-gray-800">
                  {link}
                </a>

                {index !== footerData.links.length - 1 && (
                  <span>•</span>
                )}
              </React.Fragment>
            ))}
          </div>

        </div>
      </footer>

    </div>
  );
};

export default MyOrders;
