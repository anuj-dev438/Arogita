
import api from "./api";

const usersService = {
  // Get all users with search, filters, sorting and pagination
  getUsers: async (params = {}) => {
    const response = await api.get("/users", {
      params: {
        page: params.page || 1,
        limit: params.limit || 20,
        search: params.search || undefined,
        role: params.role || undefined,
        status: params.status || undefined,
        sortBy: params.sortBy || "createdAt",
        sortOrder: params.sortOrder || "desc",
      },
    });

    return response.data;
  },

  // Get user details by ID
  getUserById: async (userId) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  // Get individual user statistics
  getUserStats: async (userId) => {
    const response = await api.get(`/users/${userId}/stats`);
    return response.data;
  },

  // Block / Unblock / Deactivate user
  updateUserStatus: async (userId, status, reason = "") => {
    const response = await api.patch(`/users/${userId}/status`, {
      status,
      ...(reason.trim() ? { reason: reason.trim() } : {}),
    });

    return response.data;
  },
};

export default usersService;
