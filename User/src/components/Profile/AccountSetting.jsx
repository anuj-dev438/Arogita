
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Edit,
  Pause,
  FileText,
  MapPin,
  CreditCard,
  Sun,
  ChevronRight,
  User,
  LogOut,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { authAPI } from "../../services/api";

const settingsItems = [
  {
    id: 1,
    title: "Edit Profile",
    subtitle: "Manage your personal information",
    icon: Edit,
    path: "/Personal-details",
  },
  {
    id: 2,
    title: "Manage Subscription",
    subtitle: "View and manage your milk plans",
    icon: Pause,
    path: "/MyPlans",
  },
  {
    id: 3,
    title: "My Orders",
    subtitle: "View your previous orders",
    icon: FileText,
    path: "/My-Orders",
  },
  {
    id: 4,
    title: "Delivery Address",
    subtitle: "Manage your delivery locations",
    icon: MapPin,
    path: "/SavedAddress",
  },
  {
    id: 5,
    title: "Wallet & Payments",
    subtitle: "Manage your wallet and payments",
    icon: CreditCard,
    path: "/Wallet",
  },
  {
    id: 6,
    title: "Notifications",
    subtitle: "Manage your notifications",
    icon: Sun,
    path: "/Notification",
  },
];

const AccountSettings = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  // ==========================================
  // FETCH LOGGED-IN USER FROM BACKEND
  // ==========================================

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await authAPI.getMe();

      // Handle common API response structures
      const userData =
        response?.data?.user ||
        response?.data?.customer ||
        response?.data ||
        response?.user;

      if (!userData || typeof userData !== "object") {
        throw new Error("User profile data not found.");
      }

      setUser(userData);
    } catch (err) {
      console.error("Profile API Error:", err);
      setError(err.message || "Unable to load account information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // ==========================================
  // USER PROFILE DETAILS
  // ==========================================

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
    "Phone number unavailable";

  const email =
    user?.email ||
    profile?.email ||
    "Email not available";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("") || "U";

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await authAPI.logout();

      navigate("/Login1", { replace: true });
    } catch (err) {
      console.error("Logout Error:", err);

      setError(
        "Unable to logout from server. Please try again."
      );

      setLoggingOut(false);
    }
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcfaf4] flex items-center justify-center">
        <div className="text-center">
          <Loader2
            size={35}
            className="animate-spin text-[#1b462e] mx-auto mb-3"
          />
          <p className="text-gray-600 text-sm">
            Loading your account...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // ERROR SCREEN
  // ==========================================

  if (error && !user) {
    return (
      <div className="min-h-screen bg-[#fcfaf4] flex items-center justify-center px-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 max-w-md w-full text-center shadow-sm">
          <AlertCircle
            size={40}
            className="text-red-500 mx-auto mb-3"
          />

          <h2 className="text-xl font-semibold text-gray-900">
            Unable to load account
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            {error}
          </p>

          <button
            onClick={fetchUserProfile}
            className="mt-5 bg-[#1b462e] text-white px-6 py-3 rounded-xl flex items-center justify-center gap-2 mx-auto hover:bg-[#143923]"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN ACCOUNT SETTINGS
  // ==========================================

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800">

      <div className="max-w-6xl mx-auto w-full sm:px-4 px-3 py-6">

        {/* HEADER */}

        <div className="mb-8 text-left">

          <h1 className="!text-3xl font-semibold !text-[#1b462e] !mb-1">
            Account Settings
          </h1>

          <p className="text-sm text-gray-500">
            Manage your milk routine and account preferences.
          </p>

        </div>

        {error && user && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT COLUMN */}

          <div className="lg:col-span-2">

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

              {settingsItems.map((item, index) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center text-left p-4 md:p-5 hover:bg-gray-50 transition-colors ${
                      index !== settingsItems.length - 1
                        ? "border-b border-gray-100"
                        : ""
                    }`}
                  >

                    {/* ICON */}

                    <div className="w-10 h-10 rounded-lg flex items-center justify-center mr-4 bg-[#f3f6f2] shrink-0">

                      <Icon
                        size={19}
                        className="text-[#1e3a34]"
                      />

                    </div>

                    {/* CONTENT */}

                    <div className="flex-grow">

                      <h3 className="font-semibold text-gray-900 text-sm md:text-base">
                        {item.title}
                      </h3>

                      <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                        {item.subtitle}
                      </p>

                    </div>

                    <ChevronRight
                      size={20}
                      className="text-gray-400 shrink-0"
                    />

                  </button>
                );
              })}

            </div>

            {/* LOGOUT BUTTON */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full mt-4 bg-white border border-gray-200 hover:bg-red-50 hover:text-red-600 text-gray-800 font-semibold py-3 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >

              {loggingOut ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing out...
                </>
              ) : (
                <>
                  <LogOut size={18} />
                  Sign Out
                </>
              )}

            </button>

          </div>

          {/* RIGHT COLUMN: PROFILE */}

          <div className="lg:col-span-1">

            <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col items-center text-center">

              <h2 className="font-bold !text-[#1b462e] text-lg self-start w-full text-left">
                Your account
              </h2>

              {/* AVATAR */}

              <div className="w-20 h-20 bg-[#e6ece7] rounded-full flex items-center justify-center my-5">

                <span className="text-2xl font-bold text-[#1e3a34]">
                  {initials}
                </span>

              </div>

              {/* NAME */}

              <h3 className="text-xl font-bold text-gray-900 mb-1">
                {fullName}
              </h3>

              {/* PHONE */}

              <p className="text-sm text-gray-500">
                {phone}
              </p>

              {/* EMAIL */}

              <p className="text-sm text-gray-500 mt-1 break-all">
                {email}
              </p>

              <div className="w-full border-t border-gray-100 mt-5 pt-4">

                <div className="flex items-center justify-between text-sm">

                  <span className="text-gray-500">
                    Account Status
                  </span>

                  <span className={`font-semibold ${
                    user?.status === "ACTIVE"
                      ? "text-green-600"
                      : "text-gray-600"
                  }`}>
                    {user?.status || "Not available"}
                  </span>

                </div>

                {user?.phoneVerifiedAt && (
                  <div className="flex items-center justify-between text-sm mt-3">

                    <span className="text-gray-500">
                      Phone Verification
                    </span>

                    <span className="text-green-600 font-semibold">
                      Verified
                    </span>

                  </div>
                )}

              </div>

              {/* REFRESH PROFILE */}

              <button
                type="button"
                onClick={fetchUserProfile}
                className="mt-5 text-sm text-[#1b462e] font-semibold flex items-center gap-2 hover:underline"
              >
                <RefreshCw size={15} />
                Refresh Profile
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default AccountSettings;
