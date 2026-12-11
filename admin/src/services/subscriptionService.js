
import api from "./api";

// ==========================================
// SUBSCRIPTION PLAN APIs (ADMIN)
// ==========================================

// Get all subscription plans
export const getSubscriptionPlans = async (params = {}) => {
  const response = await api.get("/subscription-plans", { params });
  return response.data;
};

// Get subscription plan details
export const getSubscriptionPlanDetails = async (id) => {
  const response = await api.get(`/subscription-plans/${id}`);
  return response.data;
};

// Create new subscription plan
export const createSubscriptionPlan = async (data) => {
  const response = await api.post("/subscription-plans", data);
  return response.data;
};

// Update subscription plan
export const updateSubscriptionPlan = async (id, data) => {
  const response = await api.patch(`/subscription-plans/${id}`, data);
  return response.data;
};

// Activate subscription plan
export const activateSubscriptionPlan = async (id) => {
  const response = await api.post(`/subscription-plans/${id}/activate`);
  return response.data;
};

// Deactivate subscription plan
export const deactivateSubscriptionPlan = async (id) => {
  const response = await api.post(`/subscription-plans/${id}/deactivate`);
  return response.data;
};

// ==========================================
// ADMIN SUBSCRIPTIONS APIs
// ==========================================

// Get all customer subscriptions
export const getAdminSubscriptions = async (params = {}) => {
  const response = await api.get("/admin/subscriptions", { params });
  return response.data;
};

// Process pending subscription pauses
export const processPendingPauses = async (date) => {
  const response = await api.post(
    "/admin/subscriptions/process-pauses",
    { date }
  );
  return response.data;
};

// ==========================================
// CUSTOMER SUBSCRIPTION DETAILS (ADMIN VIEW)
// ==========================================

// Get individual subscription details
export const getSubscriptionDetails = async (id) => {
  const response = await api.get(`/subscriptions/${id}`);
  return response.data;
};

// ==========================================
// MONTHLY SUBSCRIPTION TIERS
// ==========================================

// Get monthly subscription tiers
export const getMonthlyPlanTiers = async () => {
  const response = await api.get("/subscriptions/tiers");
  return response.data;
};

// ==========================================
// SUBSCRIPTION CUTOFF STATUS
// ==========================================

// Get 9 PM cutoff status
export const getSubscriptionCutoffStatus = async () => {
  const response = await api.get("/subscriptions/cutoff-status");
  return response.data;
};
