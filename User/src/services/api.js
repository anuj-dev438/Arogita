
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const apiRequest = async (endpoint, options = {}) => {
  if (!BASE_URL) {
    throw new Error("API URL is not configured. Check your .env file.");
  }

  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };

  // FormData request mein Content-Type manually set nahi karna.
  if (isFormData) {
    delete headers["Content-Type"];
    delete headers["content-type"];
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers,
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
    }),

  refresh: () =>
    apiRequest("/auth/refresh", {
      method: "POST",
    }),
};

// ==========================================
// USER PROFILE API
// ==========================================

export const userProfileAPI = {
  // Get logged-in user profile
  getProfile: () =>
    apiRequest("/users/profile"),

  // Update name, phone, DOB, preferences etc.
  updateProfile: (payload) =>
    apiRequest("/users/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // Upload profile picture
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append("avatar", file);

    return apiRequest("/users/profile/avatar", {
      method: "POST",
      body: formData,
    });
  },

  // Remove profile picture
  deleteAvatar: () =>
    apiRequest("/users/profile/avatar", {
      method: "DELETE",
    }),



  // Request email change - send OTP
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
    }),

  // Cancel pending email change
  cancelEmailChange: () =>
    apiRequest("/users/profile/email/pending", {
      method: "DELETE",
    }),
  }
export default apiRequest;
