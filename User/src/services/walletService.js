
import apiRequest from "./api";

// Get wallet details
export const getWalletBalance = async () => {
  return apiRequest("/wallet");
};

// Get wallet balance details
export const getWalletBalanceDetails = async () => {
  return apiRequest("/wallet/balance");
};

// Estimate top-up
export const estimateWalletTopup = async (amount) => {
  return apiRequest(
    `/wallet/estimate-topup?amount=${encodeURIComponent(amount)}`
  );
};

// Create pending wallet top-up transaction
export const topUpWallet = async (paymentData) => {
  return apiRequest("/wallet/topup", {
    method: "POST",
    body: JSON.stringify(paymentData),
  });
};

// Update low balance threshold
export const updateWalletThreshold = async (threshold) => {
  return apiRequest("/wallet/threshold", {
    method: "PATCH",
    body: JSON.stringify({ threshold }),
  });
};

// Get wallet transactions
export const getWalletTransactions = async (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(
    `/wallet/transactions${query ? `?${query}` : ""}`
  );
};
