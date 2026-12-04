
import apiRequest from "./api";

// ==========================================
// GET CUSTOMER DELIVERIES
// ==========================================

export const getCustomerDeliveries = async ({
  tab = "all",
  year,
  month,
  page = 1,
  limit = 20,
} = {}) => {
  const params = new URLSearchParams({
    tab,
    page: String(page),
    limit: String(limit),
  });

  if (year) params.append("year", String(year));
  if (month) params.append("month", String(month));

  return await apiRequest(
    `/delivery/customer/deliveries?${params.toString()}`
  );
};

// ==========================================
// GET DELIVERY CALENDAR
// ==========================================

export const getDeliveryCalendar = async ({ year, month } = {}) => {
  const response = await getCustomerDeliveries({
    tab: "calendar",
    year,
    month,
  });

  const data = response?.data ?? response;

  return data?.calendar;
};

// ==========================================
// GET UPCOMING DELIVERIES
// ==========================================

export const getUpcomingDeliveries = async () => {
  const response = await getCustomerDeliveries({
    tab: "upcoming",
  });

  const data = response?.data ?? response;

  return data?.upcoming || [];
};

// ==========================================
// GET DELIVERY HISTORY
// ==========================================

export const getDeliveryHistory = async ({
  page = 1,
  limit = 20,
} = {}) => {
  const response = await getCustomerDeliveries({
    tab: "history",
    page,
    limit,
  });

  const data = response?.data ?? response;

  return {
    history: data?.history || [],
    pagination: data?.pagination || {
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    },
  };
};

// ==========================================
// RATE DELIVERY PARTNER
// ==========================================

export const rateDeliveryPartner = async (
  jobId,
  rating,
  feedback = ""
) => {
  if (!jobId) {
    throw new Error("Delivery Job ID is required");
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  return await apiRequest(`/delivery/jobs/${jobId}/rate`, {
    method: "POST",
    body: JSON.stringify({
      rating,
      ...(feedback.trim() ? { feedback: feedback.trim() } : {}),
    }),
  });
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

const deliveryService = {
  getCustomerDeliveries,
  getDeliveryCalendar,
  getUpcomingDeliveries,
  getDeliveryHistory,
  rateDeliveryPartner,
};

export default deliveryService;
