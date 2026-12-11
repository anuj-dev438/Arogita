
import api from "./api";

// ==========================================
// DELIVERY PARTNERS - ADMIN SERVICES
// ==========================================

// 1. Get all delivery partners
export const getDeliveryPartners = async (params = {}) => {
  const response = await api.get("/delivery-partners", {
    params,
  });

  return response.data;
};

// 2. Get single delivery partner details
export const getDeliveryPartnerById = async (partnerId) => {
  const response = await api.get(
    `/delivery-partners/${partnerId}`
  );

  return response.data;
};

// 3. Create new delivery partner
export const createDeliveryPartner = async (partnerData) => {
  const response = await api.post(
    "/delivery-partners",
    partnerData
  );

  return response.data;
};

// 4. Update delivery partner details
export const updateDeliveryPartner = async (
  partnerId,
  partnerData
) => {
  const response = await api.patch(
    `/delivery-partners/${partnerId}`,
    partnerData
  );

  return response.data;
};

// 5. Update delivery partner status
export const updateDeliveryPartnerStatus = async (
  partnerId,
  statusData
) => {
  const response = await api.patch(
    `/delivery-partners/${partnerId}/status`,
    statusData
  );

  return response.data;
};

// 6. Get my profile (for delivery partner app, not admin)
export const getMyDeliveryPartnerProfile = async () => {
  const response = await api.get("/delivery-partners/me");

  return response.data;
};

// ==========================================
// DELIVERY PARTNER EARNINGS
// ==========================================

// 7. Get partner earnings
export const getPartnerEarnings = async (
  partnerId,
  params = {}
) => {
  const response = await api.get(
    `/delivery-partners/${partnerId}/earnings`,
    { params }
  );

  return response.data;
};

// ==========================================
// DELIVERY PARTNER PAYOUTS
// ==========================================

// 8. Create partner payout
export const createPartnerPayout = async (payoutData) => {
  const response = await api.post(
    "/delivery-partners/payouts",
    payoutData
  );

  return response.data;
};

// 9. Get all payouts
export const getPartnerPayouts = async (params = {}) => {
  const response = await api.get(
    "/delivery-partners/payouts",
    { params }
  );

  return response.data;
};
