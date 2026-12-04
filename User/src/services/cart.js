
import apiRequest from "./api";

// Get customer cart
export const getCart = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(`/cart${query ? `?${query}` : ""}`);
};

// Add product variant to cart
export const addToCart = (variantId, quantity = 1) => {
  return apiRequest("/cart/items", {
    method: "POST",
    body: JSON.stringify({
      variantId,
      quantity,
    }),
  });
};

// Update cart item quantity
export const updateCartItem = (itemId, quantity) => {
  return apiRequest(`/cart/items/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
};

// Remove cart item
export const removeCartItem = (itemId) => {
  return apiRequest(`/cart/items/${itemId}`, {
    method: "DELETE",
  });
};

// Clear cart
export const clearCart = () => {
  return apiRequest("/cart", {
    method: "DELETE",
  });
};

// Validate checkout
export const validateCheckout = (payload) => {
  return apiRequest("/cart/validate-checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};

// Checkout / Place order
export const checkout = (payload) => {
  return apiRequest("/cart/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });
};
