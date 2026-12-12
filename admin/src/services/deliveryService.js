
import api from "./api";

export const getAdminDeliveryJobs = async (params = {}) => {
  const response = await api.get("/admin/delivery/jobs", {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 100,
      ...(params.date && { date: params.date }),
      ...(params.status && { status: params.status }),
      ...(params.zone && { zone: params.zone }),
      ...(params.deliveryPartnerId && {
        deliveryPartnerId: params.deliveryPartnerId,
      }),
    },
  });

  return response.data;
};

export const assignDeliveryJob = async (payload) => {
  const response = await api.post("/admin/delivery/assign", payload);
  return response.data;
};

export const autoAssignDeliveryJobs = async (payload = {}) => {
  const response = await api.post("/admin/delivery/auto-assign", payload);
  return response.data;
};

export const assignDeliverySlot = async (partnerId, slot) => {
  const response = await api.patch(
    `/admin/delivery-partners/${partnerId}/slot`,
    { slot }
  );

  return response.data;
};

export const resendDeliveryOtp = async (jobId) => {
  const response = await api.post(`/delivery/jobs/${jobId}/resend-otp`);
  return response.data;
};
