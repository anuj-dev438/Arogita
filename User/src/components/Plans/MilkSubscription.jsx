
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiRequest from "../../services/api";
import {
  getSubscriptionPlans,
  calculateSubscription,
  createSubscription,
} from "../../services/subscriptionService";

// ==========================================
// HELPERS
// ==========================================

const getResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? response;
};

const getList = (response, keys = []) => {
  const data = getResponseData(response);

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const formatPrice = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "Price unavailable";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
};

const getPlanName = (plan) =>
  plan?.name || plan?.title || plan?.slug || "Milk Subscription";

const getPlanDescription = (plan) =>
  plan?.description || plan?.shortDesc || "Fresh milk delivered to your doorstep";

const getPlanDailyPrice = (plan) =>
  Number(plan?.totalDailyCost ?? plan?.dailyTotal ?? 0);

const getAddressLabel = (address) => {
  return [
    address?.label || address?.type || "Address",
    address?.recipientName || address?.recipient || "",
    address?.line || address?.addressLine || address?.fullAddress || "",
    address?.city || "",
    address?.state || "",
    address?.postalCode || address?.postal || "",
  ]
    .filter(Boolean)
    .join(", ");
};

// ==========================================
// MILK ICON
// ==========================================

const MilkPouchIcon = () => (
  <div className="w-16 h-16 bg-[#EAE8E1] rounded-2xl flex items-center justify-center shrink-0">
    <svg
      width="34"
      height="38"
      viewBox="0 0 36 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 10L6 34C5.8 35.5 7 37 8.5 37H27.5C29 37 30.2 35.5 30 34L27 10H9Z"
        fill="#FFFFFF"
        stroke="#D4D2C9"
        strokeWidth="1.5"
      />
      <path d="M10 4H26L27 10H9L10 4Z" fill="#3B7A57" />
      <rect x="13" y="18" width="10" height="2" rx="1" fill="#8FB39E" />
      <rect x="13" y="22" width="10" height="2" rx="1" fill="#8FB39E" />
    </svg>
  </div>
);

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function MilkSubscription() {
  const navigate = useNavigate();

  const [plans, setPlans] = useState([]);
  const [addresses, setAddresses] = useState([]);

  const [selectedId, setSelectedId] = useState("");
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [calculation, setCalculation] = useState(null);

  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [addressError, setAddressError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [durationDays] = useState(30);
  const [frequency] = useState("DAILY");
  const [billingPreference] = useState("DAILY_WALLET");

  // ==========================================
  // SELECTED PLAN
  // ==========================================

  const selectedPlan = useMemo(
    () => plans.find((plan) => plan.id === selectedId) || null,
    [plans, selectedId]
  );

  // ==========================================
  // FETCH PLANS FROM BACKEND
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const fetchPlans = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getSubscriptionPlans({
          page: 1,
          limit: 50,
          isActive: true,
        });

        const planList = getList(response, [
          "plans",
          "subscriptionPlans",
          "items",
          "results",
        ]);

        if (!mounted) return;

        setPlans(planList);

        if (planList.length > 0) {
          setSelectedId(planList[0].id);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Unable to load subscription plans.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchPlans();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================
  // FETCH CUSTOMER ADDRESSES FROM BACKEND
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const fetchAddresses = async () => {
      try {
        setAddressError("");

        const response = await apiRequest("/addresses");

        const addressList = getList(response, [
          "addresses",
          "items",
          "results",
        ]);

        if (!mounted) return;

        const activeAddresses = addressList.filter(
          (address) => address.isActive !== false
        );

        setAddresses(activeAddresses);

        const defaultAddress =
          activeAddresses.find((address) => address.isDefault) ||
          activeAddresses[0];

        if (defaultAddress) {
          setSelectedAddressId(defaultAddress.id);
        }
      } catch (err) {
        if (mounted) {
          setAddressError(
            err.message || "Unable to load saved delivery addresses."
          );
        }
      }
    };

    fetchAddresses();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================
  // CALCULATE PRICE FROM BACKEND
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const fetchCalculation = async () => {
      if (!selectedPlan?.id) {
        setCalculation(null);
        return;
      }

      try {
        setCalculating(true);

        const response = await calculateSubscription({
          planId: selectedPlan.id,
          durationDays,
          frequency,
          billingPreference,
        });

        if (mounted) {
          setCalculation(getResponseData(response));
        }
      } catch (err) {
        if (mounted) {
          setCalculation(null);
          setError(err.message || "Unable to calculate subscription.");
        }
      } finally {
        if (mounted) setCalculating(false);
      }
    };

    fetchCalculation();

    return () => {
      mounted = false;
    };
  }, [selectedPlan, durationDays, frequency, billingPreference]);

  // ==========================================
  // PRICE DISPLAY
  // ==========================================

  const calculatedAmount =
    calculation?.finalAmount ??
    calculation?.totalAmount ??
    calculation?.payableAmount ??
    calculation?.totalPrice ??
    null;

  const dailyPrice = getPlanDailyPrice(selectedPlan);

  const displayedPrice =
    calculatedAmount !== null
      ? formatPrice(calculatedAmount)
      : dailyPrice > 0
        ? formatPrice(dailyPrice * durationDays)
        : "Calculating...";

  // ==========================================
  // CONFIRM SUBSCRIPTION
  // =======================================
  const handleConfirmPlan = async () => {
  if (!selectedPlan?.id) {
    setError("Please select a subscription plan.");
    return;
  }

  if (!selectedAddressId) {
    setError("Please select a delivery address before continuing.");
    return;
  }

  try {
    setSubmitting(true);
    setError("");
    setSuccessMessage("");

    // Backend requires minimum 28 hours advance booking.
    const startsOn = new Date(
      Date.now() + 28 * 60 * 60 * 1000
    );

    const payload = {
      planId: selectedPlan.id,
      addressId: selectedAddressId,
      startsOn: startsOn.toISOString().split("T")[0],
      durationDays,
      frequency,
      billingPreference,
    };

    // Create actual subscription in backend.
    const response = await createSubscription(payload);

const result = getResponseData(response);

setSuccessMessage(
  result?.message ||
    response?.message ||
    "Your subscription has been created successfully."
);

// My Plans page par redirect
navigate("/My-Plans");

} catch (err) {
  setError(err.message || "Unable to create subscription.");
} finally {
  setSubmitting(false);
}
};

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F1] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#174E31] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#174E31] font-semibold">
            Loading subscription plans...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // NO PLANS
  // ==========================================

  if (plans.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF8F1] flex items-center justify-center px-5">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#174E31]">
            No subscription plans available
          </h2>
          <p className="text-gray-600 mt-2">
            Please check again later.
          </p>
          {error && (
            <p className="text-red-600 text-sm mt-3">{error}</p>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#FAF8F1] text-[#1E242B] flex flex-col font-sans px-5 py-5 md:px-14">

      <div className="max-w-6xl w-full mx-auto flex-grow">

        {/* HEADER */}

        <header className="mb-4 text-left">
          <h1 className="!text-3xl md:text-[34px] font-bold tracking-tight !text-[#1b462e] !mb-2">
            Milk subscription
          </h1>

          <p className="text-sm md:text-[15px] text-[#6B7280]">
            A fresh routine, made just for you.
          </p>
        </header>

        {/* ERROR */}

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {successMessage && (
          <div className="mb-5 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm">
            {successMessage}

            <button
              type="button"
              onClick={() => navigate("/My-Plans")}
              className="block mt-3 font-bold underline"
            >
              View my subscriptions
            </button>
          </div>
        )}

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

          {/* SUBSCRIPTION PLANS */}

          <section className="lg:col-span-8 flex flex-col gap-4">

            <h2 className="text-lg font-bold text-[#174E31]">
              Available plans
            </h2>

            {plans.map((plan) => {
              const isSelected = plan.id === selectedId;
              const planDailyPrice = getPlanDailyPrice(plan);

              return (
                <button
                  type="button"
                  key={plan.id}
                  onClick={() => {
                    setSelectedId(plan.id);
                    setError("");
                    setSuccessMessage("");
                  }}
                  className={`w-full text-left rounded-2xl transition-all ${
                    isSelected
                      ? "bg-[#174E31] text-white p-6 md:p-7 shadow-sm border-2 border-[#174E31]"
                      : "bg-white border border-[#EAE6DC] hover:border-[#174E31]/50 px-6 py-5"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <div className="flex items-center gap-4 mb-5">
                        <MilkPouchIcon />

                        <div>
                          <h3 className="text-xl md:text-2xl font-bold">
                            {getPlanName(plan)}
                          </h3>

                          <p className="text-xs md:text-sm text-[#B7D4C3] mt-1">
                            {getPlanDescription(plan)}
                          </p>
                        </div>
                      </div>

                      <span className="inline-block bg-[#E6C255] text-[#2A230D] text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-3">
                        SELECTED
                      </span>

                      <div className="text-3xl md:text-4xl font-extrabold">
                        {planDailyPrice > 0
                          ? formatPrice(planDailyPrice * durationDays)
                          : "Price calculated at checkout"}
                      </div>

                      <p className="text-xs md:text-sm text-[#B7D4C3] mt-2">
                        For {durationDays} days
                        {plan.durationDays
                          ? ` · Plan duration: ${plan.durationDays} days`
                          : ""}
                      </p>
                    </>
                  ) : (
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-base md:text-[17px] font-bold text-[#174E31]">
                          {getPlanName(plan)}
                        </h3>

                        <p className="text-xs text-[#6B7280] mt-1">
                          {getPlanDescription(plan)}
                        </p>
                      </div>

                      <div className="text-sm font-bold text-[#1E242B] whitespace-nowrap">
                        {planDailyPrice > 0
                          ? `${formatPrice(planDailyPrice * durationDays)} / 30 days`
                          : "View plan"}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}

            {/* PLAN ITEMS */}

            {selectedPlan?.items?.length > 0 && (
              <div className="bg-white border border-[#EAE6DC] rounded-2xl p-6">
                <h3 className="font-bold text-[#174E31] mb-4">
                  Included products
                </h3>

                <div className="space-y-3">
                  {selectedPlan.items.map((item, index) => (
                    <div
                      key={item.id || item.variantId || index}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <span className="text-gray-700">
                        {item.variant?.product?.name ||
                          item.product?.name ||
                          item.variant?.name ||
                          item.name ||
                          "Milk product"}
                      </span>

                      <span className="font-semibold text-[#174E31]">
                        {item.dailyQuantity} per day
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </section>

          {/* BILLING OVERVIEW */}

          <aside className="lg:col-span-4 flex flex-col gap-4">

            <div className="bg-white border border-[#EAE6DC] rounded-2xl text-left p-6">

              <h2 className="text-base md:text-[17px] font-bold !text-[#1b462e] mb-5">
                Billing overview
              </h2>

              <div className="space-y-4">

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C939D]">
                    SELECTED PLAN
                  </p>

                  <p className="text-sm font-bold text-[#1E242B] mt-1">
                    {getPlanName(selectedPlan)}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C939D]">
                    DURATION
                  </p>

                  <p className="text-sm font-bold text-[#1E242B] mt-1">
                    {durationDays} days
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C939D]">
                    DELIVERY FREQUENCY
                  </p>

                  <p className="text-sm font-bold text-[#1E242B] mt-1">
                    {frequency}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C939D]">
                    BILLING METHOD
                  </p>

                  <p className="text-sm font-bold text-[#1E242B] mt-1">
                    Daily wallet payment
                  </p>
                </div>

                <div className="border-t border-[#EAE6DC] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C939D]">
                    TOTAL AMOUNT
                  </p>

                  <p className="text-xl font-extrabold text-[#174E31] mt-1">
                    {calculating ? "Calculating..." : displayedPrice}
                  </p>

                  {calculation?.discountAmount > 0 && (
                    <p className="text-xs text-green-700 mt-1">
                      Discount: {formatPrice(calculation.discountAmount)}
                    </p>
                  )}
                </div>

              </div>
            </div>

            {/* DELIVERY ADDRESS */}

            <div className="bg-white border border-[#EAE6DC] rounded-2xl p-6">

              <h2 className="font-semibold !text-[#174E31] !mb-3 text-left">
                Delivery address
              </h2>

              {addressError && (
                <p className="text-sm text-red-600 mb-3">
                  {addressError}
                </p>
              )}

              {addresses.length > 0 ? (
                <select
                  value={selectedAddressId}
                  onChange={(event) =>
                    setSelectedAddressId(event.target.value)
                  }
                  className="w-full p-3 rounded-xl border border-[#EAE6DC] bg-white text-sm outline-none focus:border-[#174E31]"
                >
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {getAddressLabel(address)}
                    </option>
                  ))}
                </select>
              ) : (
                <div>
                  <p className="text-sm text-gray-600 mb-3">
                    No saved delivery address found.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/DeliveryAddress")}
                    className="text-sm font-bold text-[#174E31] underline"
                  >
                    Add delivery address
                  </button>
                </div>
              )}
            </div>

            {/* CONFIRM PLAN */}

            <button
              type="button"
              disabled={
                submitting ||
                calculating ||
                !selectedPlan ||
                !selectedAddressId
              }
              onClick={handleConfirmPlan}
              className="w-full py-4 px-4 rounded-xl bg-[#2E6B47] hover:bg-[#235638] disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm font-bold transition-colors shadow-sm"
            >
              {submitting
                ? "Creating subscription..."
                : calculating
                  ? "Calculating amount..."
                  : `Confirm plan · ${displayedPrice}`}
            </button>

            <p className="text-xs text-gray-500 text-center">
              Your subscription will be created using your selected plan and delivery address.
            </p>

          </aside>
        </main>
      </div>

      {/* FOOTER */}

      <footer className="max-w-6xl w-full mx-auto pt-12 mt-12 border-t border-[#EAE6DC] flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7280] gap-3">

        <p>Aarogita · Freshness, delivered daily.</p>

        <div className="flex items-center gap-2">
          <a href="#help" className="hover:text-[#174E31]">
            Help & support
          </a>

          <span>·</span>

          <a href="#privacy" className="hover:text-[#174E31]">
            Your privacy
          </a>
        </div>
      </footer>
    </div>
  );
}
