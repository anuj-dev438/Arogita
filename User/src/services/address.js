
import apiRequest from "./api";

// Add new address
export const addAddress = (payload) =>
  apiRequest("/addresses", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// Get all addresses
export const getAddresses = (params = {}) => {
  const query = new URLSearchParams(params).toString();

  return apiRequest(`/addresses${query ? `?${query}` : ""}`);
};

// Get address by ID
export const getAddressById = (id) =>
  apiRequest(`/addresses/${id}`);

// Update address
export const updateAddress = (id, payload) =>
  apiRequest(`/addresses/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

// Delete address
export const deleteAddress = (id) =>
  apiRequest(`/addresses/${id}`, {
    method: "DELETE",
  });

// Set default address
export const setDefaultAddress = (id) =>
  apiRequest(`/addresses/${id}/set-default`, {
    method: "PATCH",
  });

const addressAPI = {
  addAddress,
  getAddresses,
  getAddressById,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
};

export default addressAPI;
