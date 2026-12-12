
import api from "./api";

export const notificationService = {
  // Get all notifications with pagination and filters
  getNotifications: async ({
    page = 1,
    limit = 20,
    isRead,
    type,
    channel = "IN_APP",
  } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      channel,
    });

    if (isRead !== undefined) {
      params.append("isRead", String(isRead));
    }

    if (type) {
      params.append("type", type);
    }

    return api(`/notifications?${params.toString()}`);
  },

  // Get unread notification count
  getUnreadCount: async () => {
    return api("/notifications/unread-count");
  },

  // Mark one notification as read
  markAsRead: async (notificationId) => {
    return api(`/notifications/${notificationId}/read`, {
      method: "PATCH",
    });
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    return api("/notifications/read-all", {
      method: "POST",
    });
  },
};

export default notificationService;
