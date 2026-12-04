import apiRequest from "./api";

// Get customer's orders
export const getMyOrders = async (params = {}) => {
  const queryParams = new URLSearchParams(params).toString();

  const endpoint = queryParams
    ? `/orders/my-orders?${queryParams}`
    : "/orders/my-orders";

  return await apiRequest(endpoint);
};

// Get order tracking timeline
export const getOrderTimeline = async (orderId) => {
  return await apiRequest(`/orders/${orderId}/timeline`);
};

// Get order details
export const getOrderDetails = async (orderId) => {
  return await apiRequest(`/orders/${orderId}`);
};

// Cancel order
export const cancelOrder = async (orderId, reason) => {
  return await apiRequest(`/orders/${orderId}`, {
    method: "DELETE",
    body: JSON.stringify({ reason }),
  });
};