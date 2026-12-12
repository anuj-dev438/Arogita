
const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Normalize API URL
const BASE_URL = RAW_BASE_URL?.replace(/\/+$/, "");

const apiRequest = async (endpoint, options = {}) => {
  if (!BASE_URL) {
    throw new Error("API URL is not configured. Check your .env file.");
  }

  // Prevent accidental duplicate slash
  const cleanEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  // Final URL
  const url = `${BASE_URL}${cleanEndpoint}`;

  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };

  if (isFormData) {
    delete headers["Content-Type"];
    delete headers["content-type"];
  }

  console.log("API REQUEST:", {
    method: options.method || "GET",
    url,
  });

  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    console.error(
  "API ERROR DETAILS:",
  JSON.stringify(
    {
      status: response.status,
      url,
      response: data,
    },
    null,
    2
  )
);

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

// ==========================================
// AUTH API
// ==========================================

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
      body: JSON.stringify({}),
    }),

  refresh: () =>
    apiRequest("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({}),
    }),
};

// ==========================================
// USER PROFILE API
// ==========================================

export const userProfileAPI = {
  getProfile: () =>
    apiRequest("/users/profile"),

  updateProfile: (payload) =>
    apiRequest("/users/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("avatar", file);

    return apiRequest("/users/profile/avatar", {
      method: "POST",
      body: formData,
    });
  },

  deleteAvatar: () =>
    apiRequest("/users/profile/avatar", {
      method: "DELETE",
    }),

  // Request email change
  requestEmailChange: (payload) =>
    apiRequest("/users/profile/email/request-change", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Verify email change OTP
  verifyEmailChange: (payload) =>
    apiRequest("/users/profile/email/verify-change", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Resend email change OTP
  resendEmailChangeOtp: () =>
    apiRequest("/users/profile/email/resend-otp", {
      method: "POST",
      body: JSON.stringify({}),
    }),

  // Cancel pending email change
  cancelEmailChange: () =>
    apiRequest("/users/profile/email/pending", {
      method: "DELETE",
    }),
};

export default apiRequest;
