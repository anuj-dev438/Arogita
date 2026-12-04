
import apiRequest from "./api";

// ==========================================
// CUSTOMER NOTIFICATION APIs
// ==========================================

export const notificationAPI = {
  // Get paginated notifications
  getNotifications: (params = {}) => {
    const query = new URLSearchParams();

    if (params.page !== undefined) {
      query.set("page", params.page);
    }

    if (params.limit !== undefined) {
      query.set("limit", params.limit);
    }

    if (params.isRead !== undefined) {
      query.set("isRead", params.isRead);
    }

    if (params.type) {
      query.set("type", params.type);
    }

    if (params.channel) {
      query.set("channel", params.channel);
    }

    const queryString = query.toString();

    return apiRequest(
      `/notifications${queryString ? `?${queryString}` : ""}`
    );
  },

  // Get unread notification count
  getUnreadCount: () =>
    apiRequest("/notifications/unread-count"),

  // Get notification preferences
  getPreferences: () =>
    apiRequest("/notifications/preferences"),

  // Update notification preferences
  updatePreferences: (payload) =>
    apiRequest("/notifications/preferences", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // Mark single notification as read
  markAsRead: (notificationId) => {
    if (!notificationId) {
      throw new Error("Notification ID is required");
    }

    return apiRequest(
      `/notifications/${encodeURIComponent(notificationId)}/read`,
      {
        method: "PATCH",
      }
    );
  },

  // Mark all notifications as read
  markAllAsRead: () =>
    apiRequest("/notifications/read-all", {
      method: "POST",
    }),
};

// ==========================================
// ADMIN NOTIFICATION API
// Keep separate from customer UI
// ==========================================

export const adminNotificationAPI = {
  sendNotification: (payload) =>
    apiRequest("/admin/notifications/send", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export default notificationAPI;
