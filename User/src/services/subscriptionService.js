
import apiRequest from "./api";

// ==========================================
// SUBSCRIPTION PLANS
// ==========================================

// Get subscription plans from database
export const getSubscriptionPlans = (params = {}) => {
  const query = new URLSearchParams({
    page: "1",
    limit: "20",
    isActive: "true",
    ...params,
  }).toString();

  return apiRequest(`/subscription-plans?${query}`);
};

// Get single subscription plan details
export const getSubscriptionPlanDetails = (planId) => {
  if (!planId) throw new Error("Plan ID is required");

  return apiRequest(`/subscription-plans/${planId}`);
};

// Get monthly subscription tiers
// Note: Backend currently returns hardcoded tiers here.
export const getSubscriptionTiers = () =>
  apiRequest("/subscriptions/tiers");

// Alias for compatibility
export const getMonthlyPlanTiers = getSubscriptionTiers;

// ==========================================
// SUBSCRIPTION CHECKOUT
// ==========================================

// Calculate subscription price
export const calculateSubscription = (data) =>
  apiRequest("/subscriptions/calculate", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Create subscription
export const createSubscription = (data) =>
  apiRequest("/subscriptions", {
    method: "POST",
    body: JSON.stringify(data),
  });

// ==========================================
// MY PLANS
// ==========================================

// Get logged-in customer's subscriptions
export const getMySubscriptions = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(`/subscriptions${query ? `?${query}` : ""}`);
};

// Get subscription details
export const getMySubscriptionDetails = (subscriptionId) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}`);
};

// Alias for compatibility
export const getSubscriptionDetails = getMySubscriptionDetails;

// Update subscription items
export const updateSubscriptionItems = (subscriptionId, items) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}/items`, {
    method: "PATCH",
    body: JSON.stringify({ items }),
  });
};

// Renew subscription
export const renewSubscription = (subscriptionId, data = {}) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}/renew`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// Cancel subscription
export const cancelSubscription = (subscriptionId, data = {}) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// ==========================================
// PAUSE / RESUME SUBSCRIPTION
// ==========================================

// Pause subscription for selected dates or indefinitely
export const pauseSubscription = (subscriptionId, data) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}/pause`, {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// Pause tomorrow's delivery
export const pauseTomorrowDelivery = (subscriptionId, reason) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}/pause-tomorrow`, {
    method: "POST",
    ...(reason ? { body: JSON.stringify({ reason }) } : {}),
  });
};

// Alias for compatibility
export const pauseTomorrow = pauseTomorrowDelivery;

// Cancel a pending pause request
export const cancelPauseRequest = (subscriptionId, pauseDate) => {
  if (!subscriptionId || !pauseDate) {
    throw new Error("Subscription ID and pause date are required");
  }

  return apiRequest(
    `/subscriptions/${subscriptionId}/pause/${encodeURIComponent(pauseDate)}`,
    { method: "DELETE" }
  );
};

// Resume subscription
export const resumeSubscription = (subscriptionId) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  return apiRequest(`/subscriptions/${subscriptionId}/resume`, {
    method: "POST",
  });
};

// Get pause summary
export const getPauseSummary = (
  subscriptionId,
  startDate,
  endDate
) => {
  if (!subscriptionId || !startDate || !endDate) {
    throw new Error("Subscription ID, start date and end date are required");
  }

  const query = new URLSearchParams({
    startDate,
    endDate,
  }).toString();

  return apiRequest(
    `/subscriptions/${subscriptionId}/pause-summary?${query}`
  );
};

// ==========================================
// DELIVERY CALENDAR
// ==========================================

export const getDeliveryCalendar = (subscriptionId, year, month) => {
  if (!subscriptionId) throw new Error("Subscription ID is required");

  const query = new URLSearchParams({
    year: String(year),
    month: String(month),
  }).toString();

  return apiRequest(
    `/subscriptions/${subscriptionId}/calendar?${query}`
  );
};

// ==========================================
// CUTOFF STATUS
// ==========================================

export const getSubscriptionCutoffStatus = () =>
  apiRequest("/subscriptions/cutoff-status");

// ==========================================
// DEFAULT EXPORT
// ==========================================

const subscriptionService = {
  getSubscriptionPlans,
  getSubscriptionPlanDetails,
  getSubscriptionTiers,
  getMonthlyPlanTiers,

  calculateSubscription,
  createSubscription,

  getMySubscriptions,
  getMySubscriptionDetails,
  getSubscriptionDetails,
  updateSubscriptionItems,
  renewSubscription,
  cancelSubscription,

  pauseSubscription,
  pauseTomorrowDelivery,
  pauseTomorrow,
  cancelPauseRequest,
  resumeSubscription,
  getPauseSummary,

  getDeliveryCalendar,
  getSubscriptionCutoffStatus,
};

export default subscriptionService;
