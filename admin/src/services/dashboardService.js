
import api from "./api";

// Get Admin Dashboard Statistics
export const getDashboardStats = async (params = {}) => {
  try {
    const response = await api.get("/dashboard/stats", { params });
    return response.data;
  } catch (error) {
    console.error("Dashboard Stats API Error:", error);
    throw error;
  }
};
