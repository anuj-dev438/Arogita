
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const apiRequest = async (endpoint, options = {}) => {
  if (!BASE_URL) {
    throw new Error("API URL is not configured. Check your .env file.");
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    console.error("API ERROR:", {
      status: response.status,
      endpoint,
      response: data,
    });

    const errorMessage =
      data?.error?.message ||
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`;

    throw new Error(
      typeof errorMessage === "string"
        ? errorMessage
        : JSON.stringify(errorMessage)
    );
  }

  return data;
};

export const authAPI = {
  register: (payload) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        deviceType: "web",
      }),
    }),

  verifyOtp: (payload) =>
    apiRequest("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        deviceType: "web",
      }),
    }),

  resendOtp: (payload) =>
    apiRequest("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  forgotPassword: (payload) =>
    apiRequest("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  resetPassword: (payload) =>
    apiRequest("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMe: () => apiRequest("/auth/me"),

  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),

  refresh: () =>
    apiRequest("/auth/refresh", {
      method: "POST",
    }),
};

export default apiRequest;
