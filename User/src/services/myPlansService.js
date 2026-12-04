
import apiRequest from "./api";

// ======================================
// MY PLANS - SUBSCRIPTION LIST
// ======================================

export const getMyPlans = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(
    `/subscriptions${query ? `?${query}` : ""}`
  );
};

// ======================================
// SUBSCRIPTION DETAILS
// ======================================

export const getMyPlanDetails = async (subscriptionId) => {
  return apiRequest(`/subscriptions/${subscriptionId}`);
};

// ======================================
// UPDATE SUBSCRIPTION ITEMS
// ======================================

export const updateMyPlanItems = async (subscriptionId, items) => {
  return apiRequest(`/subscriptions/${subscriptionId}/items`, {
    method: "PATCH",
    body: JSON.stringify({ items }),
  });
};

// ======================================
// PAUSE SUBSCRIPTION
// ======================================

export const pauseMyPlan = async (subscriptionId, data) => {
  return apiRequest(`/subscriptions/${subscriptionId}/pause`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// ======================================
// PAUSE TOMORROW DELIVERY
// ======================================

export const pauseTomorrowDelivery = async (subscriptionId) => {
  return apiRequest(`/subscriptions/${subscriptionId}/pause-tomorrow`, {
    method: "POST",
    body: JSON.stringify({}),
  });
};

// ======================================
// GET PAUSE SUMMARY
// ======================================

export const getMyPlanPauseSummary = async (
  subscriptionId,
  startDate,
  endDate
) => {
  const query = new URLSearchParams({
    startDate,
    endDate,
  }).toString();

  return apiRequest(
    `/subscriptions/${subscriptionId}/pause-summary?${query}`
  );
};

// ======================================
// CANCEL PENDING PAUSE REQUEST
// ======================================

export const cancelMyPlanPause = async (subscriptionId, pauseDate) => {
  if (!subscriptionId || !pauseDate) {
    throw new Error("Subscription ID and pause date are required");
  }

  return apiRequest(
    `/subscriptions/${subscriptionId}/pause/${encodeURIComponent(pauseDate)}`,
    {
      method: "DELETE",
    }
  );
};

// Alias used by Myplan.jsx
export const cancelPauseRequest = cancelMyPlanPause;

// ======================================
// RESUME SUBSCRIPTION
// ======================================

export const resumeMyPlan = async (subscriptionId) => {
  return apiRequest(`/subscriptions/${subscriptionId}/resume`, {
    method: "POST",
  });
};

// ======================================
// RENEW SUBSCRIPTION
// ======================================

export const renewMyPlan = async (subscriptionId, data = {}) => {
  return apiRequest(`/subscriptions/${subscriptionId}/renew`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// ======================================
// CANCEL SUBSCRIPTION
// ======================================

export const cancelMyPlan = async (subscriptionId, reason = "") => {
  return apiRequest(`/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
};

// ======================================
// DELIVERY CALENDAR
// ======================================

export const getMyPlanDeliveryCalendar = async (
  subscriptionId,
  year,
  month
) => {
  const query = new URLSearchParams({
    year: String(year),
    month: String(month),
  }).toString();

  return apiRequest(
    `/subscriptions/${subscriptionId}/calendar?${query}`
  );
};

// ======================================
// CUTOFF STATUS
// ======================================

export const getMyPlansCutoffStatus = async () => {
  return apiRequest("/subscriptions/cutoff-status");
};
