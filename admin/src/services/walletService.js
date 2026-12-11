
import api from "./api";

// ========================================
// ADMIN PAYMENT APIs
// ========================================

// Get all payments with filters
export const getAdminPayments = async (params = {}) => {
  const response = await api.get("/admin/payments", {
    params: {
      page: 1,
      limit: 20,
      sortOrder: "desc",
      ...params,
    },
  });

  return response.data;
};

// Refund a payment (full or partial)
export const refundPayment = async (paymentId, amount, reason) => {
  const response = await api.post(
    `/admin/payments/${paymentId}/refund`,
    {
      amount,
      reason,
    }
  );

  return response.data;
};

// ========================================
// ADMIN WALLET APIs
// ========================================

// Get wallet transactions
export const getWalletTransactions = async (params = {}) => {
  const response = await api.get("/wallet/transactions", {
    params: {
      page: 1,
      limit: 20,
      sortOrder: "desc",
      ...params,
    },
  });

  return response.data;
};

// Freeze customer wallet
export const freezeWallet = async (userId, reason) => {
  const response = await api.post(
    `/admin/wallet/${userId}/freeze`,
    { reason }
  );

  return response.data;
};

// Unfreeze customer wallet
export const unfreezeWallet = async (userId) => {
  const response = await api.post(
    `/admin/wallet/${userId}/unfreeze`
  );

  return response.data;
};

// Reverse wallet transaction
export const reverseWalletTransaction = async (
  transactionId,
  reason
) => {
  const response = await api.post(
    `/admin/wallet/transactions/${transactionId}/reverse`,
    { reason }
  );

  return response.data;
};

// ========================================
// DEFAULT EXPORT
// ========================================

const walletService = {
  getAdminPayments,
  refundPayment,
  getWalletTransactions,
  freezeWallet,
  unfreezeWallet,
  reverseWalletTransaction,
};

export default walletService;
