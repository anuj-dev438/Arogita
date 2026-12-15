
import api from "./api";

const settingsService = {
  // Get all system settings
  getAllSettings: async () => {
    const response = await api.get("/settings");
    return response.data?.data ?? response.data;
  },

  // Get single setting by key
  getSetting: async (key) => {
    const response = await api.get(
      `/settings/${encodeURIComponent(key)}`
    );
    return response.data?.data ?? response.data;
  },

  // Update single setting
  updateSetting: async (key, value, description) => {
    const response = await api.patch(
      `/settings/${encodeURIComponent(key)}`,
      {
        value,
        ...(description !== undefined ? { description } : {}),
      }
    );

    return response.data?.data ?? response.data;
  },

  // Update multiple settings
  bulkUpdateSettings: async (settings) => {
    const response = await api.put("/settings/bulk", {
      settings,
    });

    return response.data?.data ?? response.data;
  },

  // Reset all settings to default values
  resetToDefaults: async () => {
    const response = await api.post("/settings/reset-defaults");
    return response.data?.data ?? response.data;
  },

  // Delete a setting
  deleteSetting: async (key) => {
    const response = await api.delete(
      `/settings/${encodeURIComponent(key)}`
    );

    return response.data?.data ?? response.data;
  },

  // Get public application configuration
  getPublicConfig: async () => {
    const response = await api.get("/settings/public");
    return response.data?.data ?? response.data;
  },
};

export default settingsService;
