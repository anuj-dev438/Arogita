
import apiRequest from "./api";

// ==========================================
// SETTINGS API SERVICES - AAROGITA MILK
// ==========================================

// 1. Get Public Configuration
// No authentication required
export const getPublicConfig = async () => {
  return await apiRequest("/settings/public");
};

// 2. Get All Settings
// Admin only
export const getAllSettings = async () => {
  return await apiRequest("/settings");
};

// 3. Get Single Setting by Key
// Admin only
export const getSetting = async (key) => {
  if (!key) throw new Error("Setting key is required");

  return await apiRequest(`/settings/${encodeURIComponent(key)}`);
};

// 4. Update Single Setting
// Admin only
export const updateSetting = async (key, payload) => {
  if (!key) throw new Error("Setting key is required");

  return await apiRequest(
    `/settings/${encodeURIComponent(key)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        value: payload.value,
        ...(payload.description !== undefined && {
          description: payload.description,
        }),
      }),
    }
  );
};

// 5. Bulk Update Settings
// Admin only
export const bulkUpdateSettings = async (settings) => {
  if (!Array.isArray(settings) || settings.length === 0) {
    throw new Error("Settings array is required");
  }

  return await apiRequest("/settings/bulk", {
    method: "PUT",
    body: JSON.stringify({ settings }),
  });
};

// 6. Delete Setting
// Admin only
export const deleteSetting = async (key) => {
  if (!key) throw new Error("Setting key is required");

  return await apiRequest(
    `/settings/${encodeURIComponent(key)}`,
    {
      method: "DELETE",
    }
  );
};

// 7. Reset Settings to Defaults
// Admin only
export const resetSettingsToDefaults = async () => {
  return await apiRequest("/settings/reset-defaults", {
    method: "POST",
  });
};

// ==========================================
// DEFAULT EXPORT
// ==========================================

const settingsService = {
  getPublicConfig,
  getAllSettings,
  getSetting,
  updateSetting,
  bulkUpdateSettings,
  deleteSetting,
  resetSettingsToDefaults,
};

export default settingsService;
