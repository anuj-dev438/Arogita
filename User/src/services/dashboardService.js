
import apiRequest from "./api";

export const getDashboardHome = async () => {
  try {
    return await apiRequest("/dashboard/home");
  } catch (error) {
    console.error("Dashboard Home API Error:", error);
    throw error;
  }
};
