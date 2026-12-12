
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Package,
  Truck,
  MapPin,
  Clock,
  CheckCircle2,
  Megaphone,
  RefreshCw,
  CheckCheck,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  LoaderCircle,
} from "lucide-react";

import notificationService from "../../Services/notificationService";

const getNotificationIcon = (type = "") => {
  const icons = {
    DELIVERY_ASSIGNED: Package,
    DELIVERY_UPDATE: Truck,
    DELIVERY_UPDATED: Truck,
    DELIVERY_CANCELLED: AlertCircle,
    DELIVERY_COMPLETED: CheckCircle2,
    DELIVERY_REMINDER: Clock,
    ADMIN_ANNOUNCEMENT: Megaphone,
  };

  return icons[type] || Bell;
};

const getNotificationColor = (type = "") => {
  if (type.includes("CANCEL")) return "bg-red-50 text-red-600";
  if (type.includes("COMPLETED")) return "bg-green-50 text-green-700";
  if (type.includes("ASSIGNED")) return "bg-blue-50 text-blue-700";
  if (type.includes("REMINDER")) return "bg-amber-50 text-amber-700";

  return "bg-emerald-50 text-emerald-700";
};

const getTimeAgo = (date) => {
  if (!date) return "";

  const diff = Math.max(0, Date.now() - new Date(date).getTime());

  if (Number.isNaN(diff)) return "";

  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days} days ago`;

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Supports common ResponseUtil response structures
const extractNotifications = (response) => {
  const root = response?.data ?? response;
  const data = root?.data ?? root;

  const notifications = Array.isArray(data)
    ? data
    : data?.notifications ?? data?.items ?? [];

  return {
    notifications,
    pagination:
      data?.pagination ??
      root?.pagination ??
      response?.pagination ??
      {},
    unreadCount:
      root?.unreadCount ??
      data?.unreadCount ??
      response?.unreadCount ??
      0,
  };
};

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [activeTab, setActiveTab] = useState("ALL");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(
    async (showLoader = true) => {
      try {
        if (showLoader) setLoading(true);

        setError("");

        const isRead =
          activeTab === "UNREAD" ? false : undefined;

        const [notificationResponse, countResponse] =
          await Promise.all([
            notificationService.getNotifications({
              page,
              limit: 10,
              isRead,
              channel: "IN_APP",
            }),
            notificationService.getUnreadCount(),
          ]);

        const result = extractNotifications(notificationResponse);
        const countRoot =
          countResponse?.data ?? countResponse;

        const countData = countRoot?.data ?? countRoot;

        setNotifications(result.notifications);
        setPagination(result.pagination);

        setUnreadCount(
          countData?.unreadCount ?? result.unreadCount ?? 0
        );
      } catch (err) {
        console.error("Notification fetch error:", err);
        setError(
          err.message || "Unable to load notifications."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [activeTab, page]
  );

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadNotifications(false);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(1);
  };

  const handleMarkAsRead = async (notification) => {
    if (notification.readAt) return;

    try {
      await notificationService.markAsRead(notification.id);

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

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );
    } catch (err) {
      console.error("Mark as read error:", err);
      setError(err.message || "Unable to mark as read.");
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);

      await notificationService.markAllAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          readAt: item.readAt || new Date().toISOString(),
          status: "READ",
        }))
      );

      setUnreadCount(0);
    } catch (err) {
      console.error("Mark all read error:", err);
      setError(err.message || "Unable to update notifications.");
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.readAt) {
      await handleMarkAsRead(notification);
    }

    const actionUrl = notification.data?.actionUrl;

    if (actionUrl) {
      navigate(actionUrl);
    }
  };

  const getCurrentPage = () =>
    pagination?.page ?? page;

  const getTotalPages = () =>
    pagination?.totalPages ??
    pagination?.pages ??
    1;

  return (
    <div className="min-h-screen bg-[#fcfaf4] px-4 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">

          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium !text-[#66816d]">
              <Bell size={16} />
              Delivery Partner
              <span>/</span>
              Notifications
            </div>

            <h1 className="!text-3xl font-bold text-left !mb-2 !text-[#17452e] sm:text-3xl">
              Notifications
            </h1>
 
            <p className="mt-1 text-sm text-gray-500">
              Stay updated with your delivery activities.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="flex items-center gap-2 rounded-xl border border-[#dce7dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#24583b] transition hover:bg-[#f0f6ef] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

        </div>

        {/* Summary Card */}
        <div className="mb-6 rounded-2xl bg-[#2E6445] p-5 text-white shadow-sm sm:p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-left text-green-100">
                Unread Notifications
              </p>

              <h2 className="mt-2 text-4xl text-left font-bold">
                {unreadCount}
              </h2>

              <p className="mt-2 text-xs text-green-100">
                Stay updated with your assigned deliveries.
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
              <Bell size={32} />
            </div>

          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div className="flex rounded-xl bg-[#eeeae0] p-1">

            {["ALL", "UNREAD"].map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`rounded-lg px-5 py-2 text-sm font-semibold transition ${
                  activeTab === tab
                    ? "bg-white text-[#17452e] shadow-sm"
                    : "text-gray-500 hover:text-[#17452e]"
                }`}
              >
                {tab === "ALL" ? "All" : `Unread (${unreadCount})`}
              </button>
            ))}

          </div>

          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0 || markingAll}
            className="flex items-center gap-2 text-sm font-semibold text-[#24583b] hover:text-[#0b3820] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {markingAll ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <CheckCheck size={17} />
            )}
            Mark all as read
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <div className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </div>

            <button
              onClick={() => loadNotifications()}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Notification List */}
        <div className="overflow-hidden rounded-2xl border border-[#e8e5da] bg-white shadow-sm">

          {loading ? (

            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <LoaderCircle
                size={35}
                className="animate-spin text-[#24583b]"
              />
              <p className="text-sm text-gray-500">
                Loading notifications...
              </p>
            </div>

          ) : notifications.length === 0 ? (

            <div className="flex min-h-80 flex-col items-center justify-center px-5 text-center">

              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#f1f5ed]">
                <Inbox size={36} className="text-[#64856a]" />
              </div>

              <h3 className="text-lg font-bold text-[#17452e]">
                No notifications yet
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                {activeTab === "UNREAD"
                  ? "You are all caught up! There are no unread notifications."
                  : "Your delivery updates and important announcements will appear here."}
              </p>

            </div>

          ) : (

            <div>

              {notifications.map((notification) => {
                const type = notification.data?.type || "";
                const Icon = getNotificationIcon(type);
                const isUnread = !notification.readAt;

                return (
                  <div
                    key={notification.id}
                    onClick={() =>
                      handleNotificationClick(notification)
                    }
                    className={`group flex cursor-pointer gap-4 border-b border-[#f0eee7] p-4 transition last:border-b-0 sm:p-5 ${
                      isUnread
                        ? "bg-[#f5f9f2] hover:bg-[#edf5e9]"
                        : "bg-white hover:bg-gray-50"
                    }`}
                  >

                    {/* Icon */}
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${getNotificationColor(type)}`}
                    >
                      <Icon size={22} />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">

                      <div className="flex flex-wrap items-center gap-2">

                        <h3 className={`text-sm text-[#17452e] ${
                          isUnread
                            ? "font-bold"
                            : "font-semibold"
                        }`}>
                          {notification.title}
                        </h3>

                        {isUnread && (
                          <span className="h-2 w-2 rounded-full bg-[#29934c]" />
                        )}

                      </div>

                      <p className="mt-1 text-sm leading-6 text-gray-600">
                        {notification.body}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-400">

                        <span className="flex items-center gap-1">
                          <Clock size={13} />
                          {getTimeAgo(notification.createdAt)}
                        </span>

                        {notification.data?.orderId && (
                          <span className="flex items-center gap-1">
                            <MapPin size={13} />
                            Order: {notification.data.orderId}
                          </span>
                        )}

                      </div>

                    </div>

                    {/* Read status */}
                    <div className="flex shrink-0 flex-col items-end justify-center gap-2">

                      {isUnread ? (
                        <span className="rounded-full bg-[#e5f4e6] px-2.5 py-1 text-[10px] font-bold text-[#24713c]">
                          NEW
                        </span>
                      ) : (
                        <CheckCircle2
                          size={17}
                          className="text-gray-300"
                        />
                      )}

                      {notification.data?.actionUrl && (
                        <ChevronRight
                          size={19}
                          className="text-gray-400 transition group-hover:translate-x-1"
                        />
                      )}

                    </div>

                  </div>
                );
              })}

            </div>
          )}

        </div>

        {/* Pagination */}
        {!loading && notifications.length > 0 && (
          <div className="mt-5 flex items-center justify-between">

            <p className="text-xs text-gray-500">
              Page {getCurrentPage()} of {getTotalPages()}
            </p>

            <div className="flex items-center gap-2">

              <button
                disabled={page <= 1}
                onClick={() => setPage((previous) => previous - 1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e1e7dc] bg-white text-[#24583b] hover:bg-[#f1f6ee] disabled:opacity-40"
              >
                <ChevronLeft size={19} />
              </button>

              <button
                disabled={page >= getTotalPages()}
                onClick={() => setPage((previous) => previous + 1)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e1e7dc] bg-white text-[#24583b] hover:bg-[#f1f6ee] disabled:opacity-40"
              >
                <ChevronRight size={19} />
              </button>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Notifications;
