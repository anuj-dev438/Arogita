
import api from "./api";

// Get all orders for Admin
export const getAdminOrders = async (params = {}) => {
  try {
    const response = await api.get("/admin/orders", {
      params: {
        page: params.page || 1,
        limit: params.limit || 20,
        sortOrder: params.sortOrder || "desc",
        ...(params.status && { status: params.status }),
        ...(params.type && { type: params.type }),
        ...(params.customerId && { customerId: params.customerId }),
        ...(params.orderNumber && { orderNumber: params.orderNumber }),
        ...(params.fromDate && { fromDate: params.fromDate }),
        ...(params.toDate && { toDate: params.toDate }),
        ...(params.sortBy && { sortBy: params.sortBy }),
      },
    });

    return response.data;
  } catch (error) {
    console.error(
      "Get Admin Orders Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Update order status
export const updateAdminOrderStatus = async (orderId, status) => {
  try {
    const response = await api.patch(
      `/admin/orders/${orderId}/status`,
      { status }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Update Order Status Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Get order timeline
export const getAdminOrderTimeline = async (orderId) => {
  try {
    const response = await api.get(
      `/orders/${orderId}/timeline`
    );

    return response.data;
  } catch (error) {
    console.error(
      "Get Order Timeline Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Send order invoice
export const sendOrderInvoice = async (orderId) => {
  try {
    const response = await api.post(
      `/orders/${orderId}/send-invoice`
    );

    return response.data;
  } catch (error) {
    console.error(
      "Send Order Invoice Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// Download order invoice
export const downloadOrderInvoice = async (orderId) => {
  try {
    const response = await api.get(
      `/orders/${orderId}/invoice`,
      {
        responseType: "blob",
      }
    );

    return response.data;
  } catch (error) {
    console.error(
      "Download Order Invoice Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getAdminOrderDetails = async (orderId) => {
  try {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error(
      "Get Admin Order Details Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};
