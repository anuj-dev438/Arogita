import apiRequest from "./api";

export const getProfile = () => apiRequest("/delivery/profile");

export const updateProfile = (payload) =>
  apiRequest("/delivery/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

export const updateAvailability = (isAvailable) =>
  apiRequest("/delivery/availability", {
    method: "POST",
    body: JSON.stringify({ isAvailable }),
  });

export const getTodayDeliveries = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return apiRequest(`/delivery/today${qs ? `?${qs}` : ""}`);
};

export const getJobDetails = (jobId) =>
  apiRequest(`/delivery/jobs/${jobId}`);

export const acceptJob = (jobId, accepted = true) =>
  apiRequest(`/delivery/jobs/${jobId}/accept`, {
    method: "POST",
    body: JSON.stringify({ accepted }),
  });

export const pickupJob = (jobId) =>
  apiRequest(`/delivery/jobs/${jobId}/pickup`, {
    method: "POST",
    body: JSON.stringify({}),
  });

export const deliverJob = (jobId, payload = {}) =>
  apiRequest(`/delivery/jobs/${jobId}/deliver`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const failJob = (jobId, payload) =>
  apiRequest(`/delivery/jobs/${jobId}/fail`, {
    method: "POST",
    body: JSON.stringify(payload),
  });