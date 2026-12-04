import apiRequest from "./api";

// 1. Get Privacy Policy
export const getPrivacyPolicy = () =>
  apiRequest("/privacy/policy");

// 2. Get Privacy Preferences
export const getPrivacyPreferences = () =>
  apiRequest("/privacy/preferences");

// 3. Update Privacy Preferences
export const updatePrivacyPreferences = (data) =>
  apiRequest("/privacy/preferences", {
    method: "PATCH",
    body: JSON.stringify(data),
  });

// 4. Get Door Photo
export const getDoorPhoto = (addressId) => {
  const query = addressId
    ? `?addressId=${encodeURIComponent(addressId)}`
    : "";

  return apiRequest(`/privacy/door-photo${query}`);
};

// 5. Upload / Update Door Photo
export const updateDoorPhoto = (data) =>
  apiRequest("/privacy/door-photo", {
    method: "POST",
    body: JSON.stringify(data),
  });

// 6. Remove Door Photo
export const removeDoorPhoto = (addressId) => {
  const query = addressId
    ? `?addressId=${encodeURIComponent(addressId)}`
    : "";

  return apiRequest(`/privacy/door-photo${query}`, {
    method: "DELETE",
  });
};

// 7. Get Delivery Proof Photos
export const getDeliveryProofs = (page = 1, limit = 20) =>
  apiRequest(
    `/privacy/delivery-proofs?page=${page}&limit=${limit}`
  );

// 8. Export User Data
export const exportUserData = () =>
  apiRequest("/privacy/data-export");

// 9. Delete Account
export const deleteAccount = (data) =>
  apiRequest("/privacy/delete-account", {
    method: "POST",
    body: JSON.stringify(data),
  });