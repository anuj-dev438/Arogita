
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaRegUser,
  FaClipboardList,
  FaCheck,
  FaChevronRight,
} from "react-icons/fa6";

import {
  privacyControls,
  photoSharingToggles,
  infoBoxText,
} from "../../Data/privacyData";

import {
  getPrivacyPreferences,
  updatePrivacyPreferences,
} from "../../services/privacyService";

// Exact mapping between frontend IDs and backend fields
const privacyFieldMap = {
  "share-delivery": "shareDeliveryPhotosWithMe",
  "allow-updates": "allowPhotoUpdatesForOrders",
};

// Extract backend preferences
const extractPreferences = (response) => {
  const preferences =
    response?.data?.preferences ??
    response?.data;

  if (!preferences || typeof preferences !== "object") {
    throw new Error("Invalid response received from server.");
  }

  return preferences;
};

const PrivacySharing = () => {
  const navigate = useNavigate();

  const [toggles, setToggles] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==================================
  // GET PRIVACY PREFERENCES FROM BACKEND
  // ==================================
  useEffect(() => {
    let isMounted = true;

    const loadPreferences = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPrivacyPreferences();
        const preferences = extractPreferences(response);

        // Backend must provide both fields
        if (
          typeof preferences.shareDeliveryPhotosWithMe !== "boolean" ||
          typeof preferences.allowPhotoUpdatesForOrders !== "boolean"
        ) {
          throw new Error(
            "Privacy preferences are missing or invalid in backend response."
          );
        }

        if (isMounted) {
          setToggles({
            "share-delivery": preferences.shareDeliveryPhotosWithMe,
            "allow-updates": preferences.allowPhotoUpdatesForOrders,
          });
        }
      } catch (err) {
        console.error("Privacy GET API error:", err);

        if (isMounted) {
          setToggles(null);
          setError(
            err.message || "Unable to load privacy preferences."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadPreferences();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==================================
  // UPDATE PRIVACY PREFERENCES
  // ==================================
  const handleToggle = async (item) => {
    const backendField = privacyFieldMap[item.id];

    if (!backendField || !toggles || savingId !== null) {
      return;
    }

    const previousValue = toggles[item.id];
    const newValue = !previousValue;

    try {
      setSavingId(item.id);
      setError("");
      setSuccess("");

      // Send only changed field to backend
      const response = await updatePrivacyPreferences({
        [backendField]: newValue,
      });

      const preferences = extractPreferences(response);

      // Verify the backend returned the saved value
      if (typeof preferences[backendField] !== "boolean") {
        throw new Error(
          "Server did not return the updated preference."
        );
      }

      // Update UI only after successful backend response
      setToggles((prev) => ({
        ...prev,
        [item.id]: preferences[backendField],
      }));

      setSuccess("Privacy preference saved successfully.");
    } catch (err) {
      console.error("Privacy PATCH API error:", err);

      // Existing state remains unchanged on failure
      setError(
        err.message || "Failed to update privacy preference."
      );
    } finally {
      setSavingId(null);
    }
  };

  // ==================================
  // LEFT SIDE ICONS
  // ==================================
  const getLeftIcon = (index) => {
    switch (index) {
      case 0:
        return <FaRegUser />;
      case 1:
        return <FaClipboardList />;
      case 2:
        return <FaCheck />;
      default:
        return <FaCheck />;
    }
  };

  // ==================================
  // NAVIGATION
  // ==================================
  const handleNavigation = (item) => {
    if (item.id === "personal-info") {
      navigate("/Personal-details");
    } else if (item.id === "privacy-policy") {
      navigate("/privacy-policy");
    } else if (item.id === "data-permissions") {
      // Add route when data permissions page is available
    }
  };

  // ==================================
  // UI
  // ==================================
  return (
    <div className="min-h-screen bg-[#fcf9f2] flex justify-center font-sans text-gray-900">

      <div className="w-full max-w-7xl p-4 md:p-8 flex flex-col">

        {/* HEADER */}
        <header className="mb-8 text-left">
          <h1 className="!text-3xl font-bold !mb-2 text-gray-800 !text-[#1b462e]">
            Privacy & photo sharing
          </h1>

          <p className="text-gray-500 text-sm">
            Manage how your information and delivery photos are used.
          </p>
        </header>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">

          {/* LEFT COLUMN */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 h-fit">

            <h2 className="text-lg font-semibold text-gray-800 mb-4 text-left !text-[#1b462e]">
              Privacy controls
            </h2>

            <div className="flex flex-col">

              {privacyControls.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleNavigation(item)}
                  className="w-full flex items-center py-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors cursor-pointer px-2 -mx-2 rounded-lg text-left"
                >

                  <div className="w-8 text-gray-600 text-lg flex justify-center items-center mr-2">
                    {getLeftIcon(index)}
                  </div>

                  <div className="flex flex-col flex-grow">

                    <span className="text-[15px] font-medium text-gray-800">
                      {item.title}
                    </span>

                    <span className="text-xs text-gray-500 mt-1">
                      {item.subtitle}
                    </span>

                  </div>

                  <div className="text-gray-400 text-sm ml-4">
                    <FaChevronRight />
                  </div>

                </button>
              ))}

            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="flex flex-col text-left">

            <div className="bg-white border border-gray-200 rounded-xl p-6">

              <h2 className="text-lg font-semibold text-gray-800 mb-1 !text-[#1b462e]">
                Delivery photo sharing
              </h2>

              <p className="text-xs text-gray-500 !mb-4">
                Choose how delivery proof photos are shared.
              </p>

              {/* LOADING */}
              {loading && (
                <div className="py-8 text-center text-sm text-gray-500">
                  Loading privacy preferences from server...
                </div>
              )}

              {/* BACKEND ERROR */}
              {!loading && toggles === null && (
                <div className="py-6 text-center">

                  <p className="text-sm text-gray-500 mb-4">
                    Unable to display your privacy preferences.
                  </p>

                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="bg-[#1b462e] text-white px-5 py-2 rounded-lg text-sm hover:bg-green-900"
                  >
                    Retry
                  </button>

                </div>
              )}

              {/* BACKEND DATA */}
              {!loading && toggles !== null && (
                <div className="flex flex-col gap-4">

                  {photoSharingToggles.map((item) => (

                    <div
                      key={item.id}
                      className="flex items-start justify-between"
                    >

                      <div className="flex flex-col pr-4">

                        <span className="text-[15px] font-medium text-gray-800">
                          {item.title}
                        </span>

                        <span className="text-xs text-gray-500 mt-1">
                          {item.subtitle}
                        </span>

                      </div>

                      {/* TOGGLE SWITCH */}
                      <button
                        type="button"
                        role="switch"
                        aria-label={item.title}
                        aria-checked={toggles[item.id]}
                        disabled={savingId !== null}
                        onClick={() => handleToggle(item)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed ${
                          toggles[item.id]
                            ? "bg-[#2e7d32]"
                            : "bg-gray-200"
                        }`}
                      >

                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            toggles[item.id]
                              ? "translate-x-5"
                              : "translate-x-1"
                          }`}
                        />

                      </button>

                    </div>

                  ))}

                  {savingId !== null && (
                    <p className="text-xs text-gray-500">
                      Saving your preference...
                    </p>
                  )}

                </div>
              )}

            </div>

            {/* INFO BOX */}
            <div className="mt-6 bg-[#e6f0eb] rounded-xl p-4 flex items-start gap-3">

              <div className="text-[#2e7d32] mt-0.5">
                <FaCheck />
              </div>

              <p className="text-sm text-gray-700 leading-relaxed">
                {infoBoxText.message}
              </p>

            </div>

          </div>
        </div>

        {/* FOOTER */}
        <footer className="mt-16 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 gap-4">

          <div>
            Aarogya - Freshness, delivered daily.
          </div>

          <div className="flex gap-2">

            <span className="cursor-pointer hover:underline">
              Help & support
            </span>

            <span>·</span>

            <span
              className="cursor-pointer hover:underline"
              onClick={() => navigate("/privacy-policy")}
            >
              Your privacy
            </span>

          </div>

        </footer>

      </div>
    </div>
  );
};

export default PrivacySharing;
