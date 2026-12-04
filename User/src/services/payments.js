
import apiRequest from "./api";

// 1. Calculate checkout payment summary
export const calculateCheckoutPayment = (paymentData) =>
  apiRequest("/payments/calculate", {
    method: "POST",
    body: JSON.stringify(paymentData),
  });

// 2. Initiate payment
export const initiatePayment = (paymentData) =>
  apiRequest("/payments", {
    method: "POST",
    body: JSON.stringify(paymentData),
  });

// 3. Verify payment
export const verifyPayment = (paymentId, verificationData) =>
  apiRequest(`/payments/${paymentId}/verify`, {
    method: "POST",
    body: JSON.stringify({
      paymentId,
      providerPaymentId: verificationData.providerPaymentId,
      providerSignature: verificationData.providerSignature,
    }),
  });

// 4. Get saved payment methods
export const getSavedPaymentMethods = () =>
  apiRequest("/payments/methods");

// 5. Save a payment method
export const savePaymentMethod = (methodData) =>
  apiRequest("/payments/methods", {
    method: "POST",
    body: JSON.stringify(methodData),
  });

// 6. Delete a saved payment method
export const deleteSavedPaymentMethod = (methodId) =>
  apiRequest(`/payments/methods/${methodId}`, {
    method: "DELETE",
  });

// 7. Set default payment method
export const setDefaultPaymentMethod = (methodId) =>
  apiRequest(`/payments/methods/${methodId}/default`, {
    method: "PATCH",
  });
