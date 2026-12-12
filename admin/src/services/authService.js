
import api from "../api";

export const adminLogin = async (email, password) => {
  const normalizedEmail = String(email ?? "").trim().toLowerCase();

  if (!normalizedEmail || !password) {
    throw new Error("Email and password are required.");
  }

  const response = await api.post("/auth/login", {
    email: normalizedEmail,
    password,
    deviceType: "web",
  });

  const user = response.data?.data?.user;
  const accessToken = response.data?.data?.accessToken;
  const refreshToken = response.data?.data?.refreshToken;

  if (!user || !accessToken) {
    throw new Error("User or access token not received.");
  }

  if (user.role !== "ADMIN") {
    throw new Error("Access denied! Only Admin can access this panel.");
  }

  localStorage.setItem("token", accessToken);
  localStorage.setItem("user", JSON.stringify(user));

  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
  }

  return user;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  const user =
    response.data?.data?.user ||
    response.data?.data;

  if (!user || user.role !== "ADMIN") {
    throw new Error("Admin access required.");
  }

  localStorage.setItem("user", JSON.stringify(user));

  return user;
};

export const adminLogout = async () => {
  try {
    await api.post("/auth/logout");
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
  }
};
