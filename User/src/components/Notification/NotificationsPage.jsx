
import React, { useCallback, useEffect, useState } from "react";
import { Check, Bell, CheckCheck, RefreshCw } from "lucide-react";

import { footerData } from "../../Data/data4";
import { notificationAPI } from "../../services/notificationService";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [readingId, setReadingId] = useState(null);

  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const limit = 20;

  // Format notification date
  const formatDate = (date) => {
    if (!date) return "";

    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) {
      return "";
    }

    return notificationDate.toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Fetch notifications and unread count
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [notificationResponse, countResponse] = await Promise.all([
        notificationAPI.getNotifications({
          page,
          limit,
        }),
        notificationAPI.getUnreadCount(),
      ]);

      const notificationData =
        notificationResponse.data?.data ?? notificationResponse.data;

      const countData =
        countResponse.data?.data ?? countResponse.data;

      setNotifications(
        Array.isArray(notificationData) ? notificationData : []
      );

      setUnreadCount(countData?.unreadCount ?? 0);

      setPagination(notificationResponse.pagination ?? null);
    } catch (err) {
      console.error("Notifications fetch error:", err);
      setError(err.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark single notification as read
  const handleMarkAsRead = async (notification) => {
    if (!notification?.id || notification.readAt || readingId) return;

    try {
      setReadingId(notification.id);

      await notificationAPI.markAsRead(notification.id);

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                readAt: new Date().toISOString(),
                status: "READ",
              }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (err) {
      console.error("Mark as read error:", err);
      setError(err.message || "Unable to mark notification as read.");
    } finally {
      setReadingId(null);
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || markingAll) return;

    try {
      setMarkingAll(true);
      setError("");

      await notificationAPI.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          readAt: item.readAt || new Date().toISOString(),
          status: "READ",
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all as read error:", err);
      setError(err.message || "Unable to mark all notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  // Get notification icon
  const getNotificationIcon = (notification) => {
    const type = notification.data?.type || "";

    if (
      type.includes("SUCCESS") ||
      type.includes("RESOLVED") ||
      type.includes("READY")
    ) {
      return <Check size={16} strokeWidth={3} />;
    }

    return <Bell size={16} />;
  };

  // Check pagination metadata
  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.totalPages ?? 1;

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">
      <div className="max-w-6xl mx-auto w-full sm:px-4 px-2 py-4 flex-grow">

        {/* Header */}
        <div className="mb-8 text-left flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-2">
              Notifications
            </h1>

            <p className="text-sm text-gray-500">
              Your latest delivery, subscription and payment updates.
            </p>

            <p className="text-xs text-[#1b462e] font-semibold mt-2">
              {unreadCount} unread notifications
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchNotifications}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh
            </button>

            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || markingAll}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1b462e] text-white text-sm hover:bg-[#143722] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <CheckCheck size={16} />
              {markingAll ? "Please wait..." : "Mark all read"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex justify-between gap-3">
            <span>{error}</span>

            <button
              onClick={fetchNotifications}
              className="font-semibold underline whitespace-nowrap"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-9 h-9 border-4 border-[#1b462e] border-t-transparent rounded-full animate-spin" />

            <p className="mt-4 text-sm text-gray-500">
              Loading your notifications...
            </p>
          </div>
        ) : notifications.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-gray-200 rounded-2xl py-16 px-4 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#e6ece7] flex items-center justify-center">
              <Bell size={28} className="text-[#1b462e]" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-800">
              No Notifications Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Your latest updates will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Notifications List */}
            <div className="space-y-3">
              {notifications.map((notification) => {
                const isRead = Boolean(notification.readAt);

                return (
                  <div
                    key={notification.id}
                    className={`flex items-start p-4 md:p-5 rounded-2xl border transition-all ${
                      isRead
                        ? "bg-[#e6ece7] border-transparent"
                        : "bg-white border-gray-200 shadow-sm"
                    }`}
                  >
                    {/* Icon */}
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mr-4 ${
                        isRead
                          ? "bg-[#1e3a34] text-white"
                          : "bg-[#e6ece7] text-[#1e3a34]"
                      }`}
                    >
                      {getNotificationIcon(notification)}
                    </div>

                    {/* Content */}
                    <div className="flex-grow flex flex-col md:flex-row md:justify-between md:items-start">

                      <div className="pr-4">
                        <h3 className="text-sm md:text-base font-bold text-gray-900 mb-1 text-left">
                          {notification.title}
                        </h3>

                        <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
                          {notification.body}
                        </p>

                        {notification.channel && (
                          <span className="inline-block mt-2 text-[10px] font-semibold uppercase tracking-wide text-[#1b462e]">
                            {notification.channel}
                          </span>
                        )}

                        {!isRead && (
                          <button
                            onClick={() => handleMarkAsRead(notification)}
                            disabled={readingId === notification.id}
                            className="block mt-3 text-xs font-semibold text-[#1b462e] hover:underline disabled:opacity-50"
                          >
                            {readingId === notification.id
                              ? "Updating..."
                              : "Mark as read"}
                          </button>
                        )}
                      </div>

                      {/* Timestamp */}
                      <div className="mt-2 md:mt-0 text-[11px] md:text-xs text-gray-400 font-medium whitespace-nowrap md:self-end">
                        {formatDate(notification.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer - Existing Design */}
      <footer className="border-t border-gray-200 mt-12 py-6 bg-[#fcfaf4]">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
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

export default Notifications;
