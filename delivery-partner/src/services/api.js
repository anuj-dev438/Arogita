
const BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim();

console.log("Environment:", import.meta.env.MODE);
console.log("API BASE URL:", BASE_URL);

const apiRequest = async (endpoint, options = {}) => {
  if (!BASE_URL) {
    throw new Error(
      "API URL is not configured. Check delivery-partner/.env file and restart Vite."
    );
  }

  const { _retried, ...fetchOptions } = options;

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...fetchOptions.headers,
    },
  });

  if (
    response.status === 401 &&
    !_retried &&
    endpoint !== "/auth/login" &&
    endpoint !== "/auth/refresh"
  ) {
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });

    if (refreshRes.ok) {
      return apiRequest(endpoint, {
        ...fetchOptions,
        _retried: true,
      });
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    const errorMessage =
      data?.error?.message ||
      data?.message ||
      `Request failed with status ${response.status}`;

    const err = new Error(errorMessage);
    err.status = response.status;
    throw err;
  }

  return data;
};

export const authAPI = {
  login: (payload) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        ...payload,
        deviceType: "web",
      }),
    }),

  getMe: () => apiRequest("/auth/me"),

  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),

  refresh: () =>
    apiRequest("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({}),
    }),
};

export default apiRequest;
