
import apiRequest from "./api";

// Get active banners
export const getBanners = async (placement = "HOME") => {
  try {
    const response = await apiRequest(
      `/banners?placement=${encodeURIComponent(placement)}`
    );

    console.log("Banner API Response:", response);

    // ResponseUtil.success() response handling
    return response?.data?.data || response?.data || [];
  } catch (error) {
    console.error("Get banners failed:", error);
    throw error;
  }
};

// Get banner by ID
export const getBannerById = async (id) => {
  try {
    const response = await apiRequest(`/banners/${id}`);

    return response?.data?.data || response?.data;
  } catch (error) {
    console.error("Get banner by ID failed:", error);
    throw error;
  }
};
