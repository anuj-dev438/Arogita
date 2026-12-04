
import apiRequest from "./api";

const unwrap = (response) => response?.data ?? response;

// GET /subscriptions/:id/calendar?year=&month=
export const getDeliveryCalendar = async (subscriptionId, year, month) => {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });

  const response = await apiRequest(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/calendar?${params.toString()}`
  );

  return unwrap(response);
};

// GET /subscriptions/:id/pause-summary?startDate=&endDate=
export const getPauseSummary = async (subscriptionId, startDate, endDate) => {
  const params = new URLSearchParams({ startDate, endDate });

  const response = await apiRequest(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/pause-summary?${params.toString()}`
  );

  return unwrap(response);
};

// POST /subscriptions/:id/pause
export const pauseSubscription = async (subscriptionId, payload) => {
  const response = await apiRequest(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/pause`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );

  return unwrap(response);
};

// DELETE /subscriptions/:id/pause/:pauseDate
export const cancelPauseDate = async (subscriptionId, pauseDate) => {
  const response = await apiRequest(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/pause/${encodeURIComponent(pauseDate)}`,
    {
      method: "DELETE",
    }
  );

  return unwrap(response);
};

// POST /subscriptions/:id/resume
export const resumeSubscription = async (subscriptionId) => {
  const response = await apiRequest(
    `/subscriptions/${encodeURIComponent(subscriptionId)}/resume`,
    {
      method: "POST",
      body: JSON.stringify({}),
    }
  );

  return unwrap(response);
};

// GET /subscriptions/:id
export const getSubscriptionDetails = async (subscriptionId) => {
  const response = await apiRequest(
    `/subscriptions/${encodeURIComponent(subscriptionId)}`
  );

  return unwrap(response);
};

// GET /subscriptions
export const getUserSubscriptions = async () => {
  const response = await apiRequest("/subscriptions?page=1&limit=20");

  return unwrap(response);
};
