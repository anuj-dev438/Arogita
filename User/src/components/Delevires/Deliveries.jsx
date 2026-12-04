
import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  MapPin,
  Clock,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { footerData } from "../../Data/data5";
import { getCustomerDeliveries } from "../../services/deliveryService";

const Deliveries = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Calendar");

  const [currentDate, setCurrentDate] = useState(new Date());
  const [deliveryData, setDeliveryData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const tabs = ["Calendar", "Upcoming", "History"];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;

  // ==========================================
  // FETCH CUSTOMER DELIVERY DATA
  // ==========================================

  const fetchDeliveries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCustomerDeliveries({
        tab: "all",
        year,
        month,
        page: 1,
        limit: 20,
      });

      // Supports both direct data and { success, data } response
      const result = response?.data ?? response;

      setDeliveryData(result);
    } catch (err) {
      console.error("Delivery API error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load deliveries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, [year, month]);

  // ==========================================
  // CALENDAR HELPERS
  // ==========================================

  const calendar = deliveryData?.calendar;

  const calendarDays = calendar?.days || [];

  const firstDay = new Date(year, month - 1, 1).getDay();

  const monthName =
    calendar?.monthFormatted ||
    new Date(year, month - 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });

  const getDateStyles = (status) => {
    switch (status) {
      case "DELIVERED":
        return "bg-[#e6ece7] text-[#1b462e]";

      case "PAUSED":
        return "bg-[#fdf1cc] text-gray-800";

      case "MISSED":
        return "bg-[#fae3e3] text-red-700";

      case "FREE_DAY":
        return "bg-[#e4f0fa] text-blue-700";

      case "SCHEDULED":
        return "bg-[#e6ece7] text-[#1b462e]";

      case "NO_DELIVERY":
      default:
        return "bg-white border border-gray-100 text-gray-400";
    }
  };

  const legend = [
    {
      label: "Delivered",
      color: "bg-[#e6ece7]",
    },
    {
      label: "Paused",
      color: "bg-[#fdf1cc]",
    },
    {
      label: "Missed",
      color: "bg-[#fae3e3]",
    },
    {
      label: "Free day",
      color: "bg-[#e4f0fa]",
    },
  ];

  const calendarCells = useMemo(() => {
    return [
      ...Array(firstDay).fill(null),
      ...calendarDays,
    ];
  }, [firstDay, calendarDays]);

  const changeMonth = (direction) => {
    setCurrentDate((previous) => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      );
    });
  };

  // ==========================================
  // UPCOMING DELIVERIES
  // ==========================================

  const upcomingDeliveries = deliveryData?.upcoming || [];

  // ==========================================
  // DELIVERY HISTORY
  // ==========================================

  const historyDeliveries = deliveryData?.history || [];

  // ==========================================
  // FORMAT HELPERS
  // ==========================================

  const formatDate = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    const value = status?.toUpperCase();

    if (value === "DELIVERED") {
      return "bg-[#e6ece7] text-[#2e6b52]";
    }

    if (value === "FAILED" || value === "MISSED") {
      return "bg-[#fae3e3] text-red-700";
    }

    return "bg-[#fdf1cc] text-yellow-800";
  };

  // ==========================================
  // UPCOMING DELIVERY CARD
  // ==========================================

  const renderUpcomingCard = (delivery, index) => (
    <div
      key={delivery.orderId || delivery.date || index}
      className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-bold text-gray-900 text-lg">
          {formatDate(delivery.date)}
        </h3>

        <span
          className={`text-xs px-3 py-1 rounded-md font-semibold ${
            delivery.isPaused
              ? "bg-[#fdf1cc] text-yellow-800"
              : "bg-[#e6ece7] text-[#2e6b52]"
          }`}
        >
          {delivery.isPaused ? "PAUSED" : "UPCOMING"}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
        <Clock size={15} />
        <span>Expected by {delivery.targetBy || "9:00 AM"}</span>
      </div>

      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 shrink-0 bg-[#fdf8e7] rounded-lg flex items-center justify-center border border-gray-100">
          <Package size={20} className="text-[#2e6b52]" />
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-900">
            {delivery.itemsSummary || "Scheduled delivery"}
          </p>

          {delivery.items?.map((item, itemIndex) => (
            <p
              key={itemIndex}
              className="text-xs text-gray-500 mt-1"
            >
              {item.productName} - {item.variantName} × {item.quantity}
            </p>
          ))}
        </div>
      </div>

      {delivery.deliveryAddress && (
        <div className="flex gap-2 text-xs text-gray-500 mb-3">
          <MapPin size={15} className="shrink-0" />
          <span>{delivery.deliveryAddress}</span>
        </div>
      )}

      <div className="flex justify-between items-center border-t pt-3 mt-3">
        <span className="text-sm text-gray-600">
          Total Amount
        </span>

        <span className="font-bold text-[#1b462e] flex items-center">
          <IndianRupee size={15} />
          {delivery.totalAmount ?? 0}
        </span>
      </div>
    </div>
  );

  // ==========================================
  // HISTORY CARD
  // ==========================================

  const renderHistoryCard = (delivery, index) => (
    <div
      key={delivery.orderId || index}
      className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm"
    >
      <div className="flex justify-between items-start gap-2 mb-3">
        <div>
          <h3 className="font-bold text-gray-900">
            {formatDate(delivery.date)}
          </h3>

          <p className="text-xs text-gray-400 mt-1">
            Order: {delivery.orderNumber}
          </p>
        </div>

        <span
          className={`text-[10px] px-2.5 py-1 rounded-md font-bold ${getStatusStyle(
            delivery.status
          )}`}
        >
          {delivery.badge?.text || delivery.status}
        </span>
      </div>

      {delivery.subscriptionItems?.map((item, itemIndex) => (
        <div key={`sub-${itemIndex}`} className="flex gap-3 mb-3">
          <div className="w-9 h-9 bg-[#fdf8e7] rounded-lg flex items-center justify-center">
            <Package size={18} className="text-[#2e6b52]" />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">
              {item.productName}
            </p>
            <p className="text-xs text-gray-500">
              {item.variantName} × {item.quantity}
            </p>
          </div>

          <span className="text-sm font-medium">
            ₹{item.charge}
          </span>
        </div>
      ))}

      {delivery.oneTimeItems?.map((item, itemIndex) => (
        <div key={`one-${itemIndex}`} className="flex gap-3 mb-3">
          <div className="w-9 h-9 bg-[#fdf8e7] rounded-lg flex items-center justify-center">
            <Package size={18} className="text-[#2e6b52]" />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-800">
              {item.productName}
            </p>
            <p className="text-xs text-gray-500">
              {item.variantName} × {item.quantity}
            </p>
          </div>

          <span className="text-sm font-medium">
            ₹{item.charge}
          </span>
        </div>
      ))}

      {delivery.isMissed && delivery.missedNote && (
        <p className="text-sm text-red-600 mt-2">
          {delivery.missedNote}
        </p>
      )}

      <div className="border-t pt-3 mt-3 flex justify-between items-center">
        <span className="text-sm text-gray-600">
          {delivery.charge?.isFree ? "Free Delivery" : "Total Paid"}
        </span>

        <span className="font-bold text-[#1b462e]">
          {delivery.charge?.chargeFormatted ||
            `₹${delivery.charge?.totalAmount ?? 0}`}
        </span>
      </div>

          {delivery.status?.toUpperCase() === "DELIVERED" && (
        <button
          type="button"
          onClick={() =>
            navigate("/report&problem", {
              state: {
                orderId: delivery.orderId,
              },
            })
          }
          className="mt-4 block w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          Report a Problem
        </button>
      )}
    </div>
  );
  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">
      <div className="max-w-6xl mx-auto w-full px-4 py-4 flex-grow">

        {/* Header */}
        <div className="mb-6 text-left">
          <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-2">
            Deliveries
          </h1>

          <p className="text-sm text-gray-500">
            Your upcoming deliveries and delivery history.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-[#1e3a34] text-white"
                  : "bg-transparent text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl p-10 text-center border">
            <RefreshCw className="animate-spin mx-auto mb-3 text-[#1b462e]" />
            <p className="text-gray-500 text-sm">
              Loading your deliveries...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="bg-white rounded-2xl p-8 text-center border border-red-200">
            <p className="text-red-600 mb-4">{error}</p>

            <button
              onClick={fetchDeliveries}
              className="px-5 py-2 rounded-full bg-[#1b462e] text-white text-sm"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Calendar Tab */}
            {activeTab === "Calendar" && (
              <>
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-2xl p-6 md:p-8 border border-gray-200 shadow-sm">

                    {/* Calendar Header */}
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold !text-[#1b462e]">
                        {monthName}
                      </h2>

                      <div className="flex gap-2">
                        <button
                          onClick={() => changeMonth(-1)}
                          className="p-2 hover:bg-gray-100 rounded-md text-gray-500"
                          aria-label="Previous month"
                        >
                          <ChevronLeft size={20} />
                        </button>

                        <button
                          onClick={() => changeMonth(1)}
                          className="p-2 hover:bg-gray-100 rounded-md text-gray-500"
                          aria-label="Next month"
                        >
                          <ChevronRight size={20} />
                        </button>
                      </div>
                    </div>

                    {/* Days of Week */}
                    <div className="grid grid-cols-7 gap-2 mb-4 text-center">
                      {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                          <div
                            key={day}
                            className="text-xs font-semibold text-gray-400"
                          >
                            {day}
                          </div>
                        )
                      )}
                    </div>

                    {/* Dates Grid */}
                    <div className="grid grid-cols-7 gap-2 mb-12">
                      {calendarCells.map((item, index) => (
                        <div
                          key={item?.date || `empty-${index}`}
                          className={`h-12 flex items-center justify-center rounded-lg text-sm transition-colors ${
                            item
                              ? getDateStyles(item.status)
                              : "bg-transparent"
                          }`}
                          title={
                            item
                              ? `${item.status} ${
                                  item.itemsSummary || ""
                                }`
                              : ""
                          }
                        >
                          {item?.dayNumber ?? ""}
                        </div>
                      ))}
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap gap-6 items-center">
                      {legend.map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center space-x-2"
                        >
                          <div
                            className={`w-3.5 h-3.5 rounded-sm ${item.color}`}
                          />
                          <span className="text-xs font-medium text-gray-600">
                            {item.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Upcoming Preview */}
                <div className="lg:col-span-1 space-y-4">
                  <h2 className="font-bold text-lg text-[#1b462e]">
                    Upcoming Deliveries
                  </h2>

                  {upcomingDeliveries.length > 0 ? (
                    upcomingDeliveries
                      .slice(0, 3)
                      .map(renderUpcomingCard)
                  ) : (
                    <div className="bg-white rounded-2xl p-6 text-center border">
                      <Package className="mx-auto text-gray-300 mb-2" size={30} />
                      <p className="text-sm text-gray-500">
                        No upcoming deliveries.
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Upcoming Tab */}
         {activeTab === "Upcoming" && (
<div className="lg:col-span-3 space-y-4">
   <h2
    style={{
      display: "block",
      visibility: "visible",
      opacity: 1,
      color: "#1b462e",
      fontSize: "24px",
      fontWeight: "bold",
    }}
  >
    Upcoming Deliveries
  </h2>

    {upcomingDeliveries.length > 0 ? (
      upcomingDeliveries.map(renderUpcomingCard)
    ) : (
      <p className="text-gray-500">
        No upcoming deliveries found.
      </p>
    )}
  </div>
)} 

            {/* History Tab */}
            {activeTab === "History" && (
              <div className="lg:col-span-3 space-y-4">
                <h2 className="text-xl font-bold text-[#1b462e]">
                  Delivery History
                </h2>

                {historyDeliveries.length > 0 ? (
                  historyDeliveries.map(renderHistoryCard)
                ) : (
                  <div className="bg-white rounded-2xl p-8 text-center border">
                    <Package className="mx-auto text-gray-300 mb-3" size={35} />
                    <p className="text-gray-500">
                      No delivery history found.
                    </p>
                  </div>
                )}

                {deliveryData?.pagination?.totalPages > 1 && (
                  <p className="text-xs text-gray-500 text-center">
                    Showing page {deliveryData.pagination.page} of{" "}
                    {deliveryData.pagination.totalPages}
                  </p>
                )}
              </div>
            )}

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

                {index !== footerData.links.length - 1 && <span>•</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Deliveries;
