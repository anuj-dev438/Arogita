
import api from "./api";

// Send notification to one user or all active users
export const sendAdminNotification = async (payload) => {
  try {
    const response = await api.post(
      "/admin/notifications/send",
      payload
    );

    return response.data;
  } catch (error) {
    console.error(
      "Send notification failed:",
      error.response?.data || error.message
    );

    throw error;
  }
};
export const getUnreadNotificationCount = async () => {
  try {
    const response = await api.get("/notifications/unread-count");
    return response.data;
  } catch (error) {
    console.error(
      "Unread notification count error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
