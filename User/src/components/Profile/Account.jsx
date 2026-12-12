
import React, { useEffect, useState } from "react";
import {
  FaLocationDot,
  FaBagShopping,
  FaRegCreditCard,
  FaRegBell,
  FaPen,
  FaCheck,
  FaRegUser,
  FaUserPlus,
  FaChevronRight,
} from "react-icons/fa6";

import { useNavigate } from "react-router-dom";
import apiRequest, { authAPI } from "../../services/api";

const AVATAR_STORAGE_KEY = "aarogita_profile_avatar";

// Extract avatar URL from profile response
const getAvatarUrl = (data) => {
  if (!data || typeof data !== "object") return "";

  const possibleFields = [
    data.avatarUrl,
    data.avatar,
    data.profileImage,
    data.profilePicture,
    data.imageUrl,
    data.photoUrl,
    data.url,
  ];

  return (
    possibleFields.find(
      (value) => typeof value === "string" && value.trim()
    ) || ""
  );
};

const Account = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [imageError, setImageError] = useState(false);

  // FETCH PROFILE
  const fetchProfile = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const response = await apiRequest("/users/profile");

      console.log("ACCOUNT PROFILE RESPONSE:", response);

      const userData = response?.data;

      if (!userData) {
        throw new Error("Profile data not received from server.");
      }

      const serverAvatar = getAvatarUrl(userData);

      const cachedAvatar =
        localStorage.getItem(AVATAR_STORAGE_KEY) || "";

      // Backend avatar has priority, otherwise use local cached image.
      const avatarUrl = serverAvatar || cachedAvatar;

      // Keep the latest backend URL in local storage.
      if (serverAvatar) {
        localStorage.setItem(
          AVATAR_STORAGE_KEY,
          serverAvatar
        );
      }

      console.log("ACCOUNT PROFILE DATA:", userData);
      console.log("ACCOUNT SERVER AVATAR:", serverAvatar);
      console.log("ACCOUNT FINAL AVATAR:", avatarUrl);

      setUser({
        ...userData,
        avatarUrl,
      });

      setImageError(false);
    } catch (err) {
      console.error("ACCOUNT PROFILE ERROR:", err);
      setError(err.message || "Unable to load profile.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // PROFILE DETAILS
  const profile = user?.customerProfile || user?.profile || {};

  const fullName =
    user?.name ||
    user?.fullName ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    profile?.name ||
    "Customer";

  const phone =
    user?.phone ||
    user?.phoneNumber ||
    profile?.phone ||
    "Phone not available";

  const email =
    user?.email ||
    profile?.email ||
    "Email not available";

  const avatarUrl =
    getAvatarUrl(user) ||
    getAvatarUrl(profile) ||
    localStorage.getItem(AVATAR_STORAGE_KEY) ||
    "";

  const initials =
    fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U";

  // MENU ITEMS
  const menuGroup1 = [
    {
      icon: <FaLocationDot />,
      title: "Saved addresses",
      path: "/SavedAddress",
    },
    {
      icon: <FaBagShopping />,
      title: "My orders",
      path: "/My-Orders",
    },
    {
      icon: <FaRegCreditCard />,
      title: "Manage plans",
      subtitle: "View your active plans",
      isActive: true,
      path: "/My-Plans",
    },
    {
      icon: <FaRegBell />,
      title: "Notification preferences",
      path: "/Notification",
    },
    {
      icon: <FaPen />,
      title: "My Plans",
      path: "/My-Plans",
    },
  ];

  const menuGroup2 = [
    {
      icon: <FaCheck />,
      title: "Privacy & photo sharing",
      path: "/Privacy&Photo",
    },
    {
      icon: <FaRegUser />,
      title: "Account Settings",
      path: "/account-settings",
    },
    {
      icon: <FaUserPlus />,
      title: "Help & support",
      path: "/HelpSupport",
    },
  ];

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setError("");

      await authAPI.logout();

      // Do not remove avatar cache on logout.
      navigate("/Login1", { replace: true });
    } catch (err) {
      console.error("Logout Error:", err);

      setError(err.message || "Unable to logout. Please try again.");
      setLoggingOut(false);
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcf9f2] flex items-center justify-center">
        <div className="text-center">
          <div className="w-9 h-9 border-4 border-[#1b462e] border-t-transparent rounded-full animate-spin mx-auto mb-3" />

          <p className="text-sm text-gray-500">
            Loading account information...
          </p>
        </div>
      </div>
    );
  }

  // ERROR
  if (!user) {
    return (
      <div className="min-h-screen bg-[#fcf9f2] flex items-center justify-center px-4">
        <div className="bg-white p-6 rounded-xl border text-center max-w-md w-full">
          <p className="text-red-600 mb-4">
            {error || "Unable to load account information."}
          </p>

          <button
            type="button"
            onClick={() => fetchProfile()}
            className="bg-[#1b462e] text-white px-6 py-3 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // MENU RENDERER
  const renderMenu = (items) =>
    items.map((item) => (
      <button
        type="button"
        key={item.title}
        onClick={() => navigate(item.path)}
        className="w-full flex items-center p-4 border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors text-left"
      >
        <div
          className={`w-6 mr-4 flex justify-center items-center text-lg ${
            item.isActive ? "text-blue-600" : "text-gray-600"
          }`}
        >
          {item.icon}
        </div>

        <div className="flex flex-col flex-grow">
          <span
            className={`text-[18px] ${
              item.isActive
                ? "text-blue-600 font-semibold"
                : "text-gray-800 font-medium"
            }`}
          >
            {item.title}
          </span>

          {item.subtitle && (
            <span className="text-xs text-gray-400 mt-1">
              {item.subtitle}
            </span>
          )}
        </div>

        <div className="text-gray-400 text-sm">
          <FaChevronRight />
        </div>
      </button>
    ));

  // MAIN UI
  return (
    <div className="min-h-screen bg-[#fcf9f2] flex justify-center font-sans text-gray-900">
      <div className="w-full max-w-6xl px-2 md:px-4 py-4 flex flex-col">

        {/* HEADER */}
        <header className="mb-8 text-left">
          <h1
            style={{ color: "#1b462e", textAlign: "left" }}
            className="!font-bold !text-3xl !opacity-100 !mb-1"
          >
            Account
          </h1>

          <p className="!opacity-100 !text-sm !mt-0">
            Your account, delivery details and preferences.
          </p>
        </header>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* MAIN CONTENT */}
        <div className="flex flex-col-reverse md:grid md:grid-cols-3 md:gap-6 flex-grow">

          {/* LEFT COLUMN */}
          <div className="md:col-span-2">

            {/* MENU GROUP 1 */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
              {renderMenu(menuGroup1)}
            </div>

            {/* MENU GROUP 2 */}
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-6">
              {renderMenu(menuGroup2)}
            </div>

            {/* LOGOUT */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full p-4 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer text-center disabled:opacity-60"
            >
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </div>

          {/* RIGHT COLUMN - PROFILE */}
          <div className="md:col-span-1 mb-6 md:mb-0">
            <div className="bg-white border border-gray-200 rounded-xl p-8 flex flex-col items-start">

              {/* PROFILE AVATAR */}
              <div className="w-16 h-16 bg-[#e6ece7] text-[#1b462e] rounded-full flex items-center justify-center text-xl font-semibold mb-4 overflow-hidden border-2 border-[#e6ece7] shrink-0">

                {avatarUrl && !imageError ? (
                  <img
                    key={avatarUrl}
                    src={avatarUrl}
                    alt={`${fullName}'s profile`}
                    className="w-full h-full object-cover"
                    onLoad={() => setImageError(false)}
                    onError={() => {
                      console.error(
                        "PROFILE IMAGE FAILED TO LOAD:",
                        avatarUrl
                      );

                      setImageError(true);
                    }}
                  />
                ) : (
                  <span>{initials}</span>
                )}
              </div>

              {/* NAME */}
              <div className="text-lg font-semibold mb-5 text-gray-800">
                {fullName}
              </div>

              {/* PHONE */}
              <div className="text-sm text-gray-500 mb-2">
                {phone}
              </div>

              {/* EMAIL */}
              <div className="text-sm text-gray-500 break-all">
                {email}
              </div>

              {/* REFRESH PROFILE */}
              <button
                type="button"
                onClick={() => fetchProfile()}
                disabled={loading}
                className="mt-5 text-sm font-medium text-[#1b462e] hover:underline disabled:opacity-60"
              >
                Refresh profile
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <footer className="mt-12 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 gap-4">
          <div>
            Aarogita Milk - Freshness, delivered daily.
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate("/HelpSupport")}
              className="hover:underline"
            >
              Help & support
            </button>

            <span>·</span>

            <button
              type="button"
              onClick={() => navigate("/Privacy&Photo")}
              className="hover:underline"
            >
              Your privacy
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Account;
