
import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Minus,
  Plus,
  PenLine,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

import { subscribeData } from "../../Data/dairyData";

import { getProductDetails } from "../../services/productService";
import {
  calculateSubscription,
  createSubscription,
} from "../../services/subscriptionService";

import apiRequest from "../../services/api";

// -----------------------------------------
// RESPONSE HELPERS
// -----------------------------------------

const getId = (item) =>
  item?.id || item?.productId || item?._id || null;

const unwrapProductResponse = (response) => {
  let result = response;

  for (let i = 0; i < 6 && result; i++) {
    if (
      result?.id ||
      result?.productId ||
      result?._id
    ) {
      return result;
    }

    if (result?.product) {
      result = result.product;
    } else if (result?.data) {
      result = result.data;
    } else {
      break;
    }
  }

  return null;
};

const unwrapResponse = (response) => {
  let result = response;

  for (let i = 0; i < 5 && result; i++) {
    if (result?.data !== undefined) {
      result = result.data;
    } else {
      break;
    }
  }

  return result;
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Minimum 28 hours advance booking.
const getMinimumStartDate = () => {
  const minimumDate = new Date();
  minimumDate.setHours(minimumDate.getHours() + 28);
  minimumDate.setHours(0, 0, 0, 0);

  return minimumDate;
};

export default function Subscribe() {
  const navigate = useNavigate();
  const location = useLocation();

  // -----------------------------------------
  // PRODUCT AND VARIANT FROM PRODUCT DETAIL
  // -----------------------------------------

  const selectedProduct = location.state?.product;
  const selectedVariant = location.state?.variant;

  const productId =
    location.state?.productId ||
    getId(selectedProduct);

  const selectedVariantId = getId(selectedVariant);

  // -----------------------------------------
  // PRODUCT API STATES
  // -----------------------------------------

  const [product, setProduct] = useState(null);
  const [productLoading, setProductLoading] = useState(true);
  const [productError, setProductError] = useState("");

  // -----------------------------------------
  // SUBSCRIPTION FORM STATES
  // -----------------------------------------

  const [quantity, setQuantity] = useState(1);

  const [activePlan, setActivePlan] = useState(
    subscribeData.planLengths?.[0]?.id || "30days"
  );

  const [billingMethod, setBillingMethod] = useState("wallet");

  const minimumStartDate = useMemo(
    () => getMinimumStartDate(),
    []
  );

  const [startDate, setStartDate] = useState(
    formatDate(minimumStartDate)
  );

  const [showCalendar, setShowCalendar] = useState(false);

  const [calendarMonth, setCalendarMonth] = useState(
    new Date(
      minimumStartDate.getFullYear(),
      minimumStartDate.getMonth(),
      1
    )
  );

  // -----------------------------------------
  // API STATES
  // -----------------------------------------

  const [loading, setLoading] = useState(false);
  const [calculating, setCalculating] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [addressId, setAddressId] = useState(null);
  const [backendQuote, setBackendQuote] = useState(null);

  // -----------------------------------------
  // 1. FETCH PRODUCT DETAILS
  // -----------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      if (!productId) {
        setProductError(
          "Product ID missing. Please open Subscribe from the product details page."
        );

        setProductLoading(false);
        return;
      }

      try {
        setProductLoading(true);
        setProductError("");

        const response = await getProductDetails(productId);

        console.log("Product API response:", response);

        const result = unwrapProductResponse(response);

        const fallbackProduct =
          selectedProduct &&
          String(getId(selectedProduct)) === String(productId)
            ? selectedProduct
            : null;

        const finalProduct = result || fallbackProduct;

        if (!finalProduct) {
          throw new Error(
            "Product details not found. Please try again."
          );
        }

        if (isMounted) {
          setProduct(finalProduct);
        }
      } catch (err) {
        console.error("Product API error:", err);

        if (isMounted) {
          setProductError(
            err?.message ||
            "Unable to load product details."
          );
        }
      } finally {
        if (isMounted) {
          setProductLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  // -----------------------------------------
  // 2. PRODUCT VARIANTS
  // -----------------------------------------

  const productVariants = useMemo(() => {
    if (!product) return [];

    if (Array.isArray(product.variants)) {
      return product.variants;
    }

    if (Array.isArray(product.productVariants)) {
      return product.productVariants;
    }

    return selectedVariant ? [selectedVariant] : [];
  }, [product, selectedVariant]);

  const apiVariant = useMemo(() => {
    if (!selectedVariantId) return null;

    return productVariants.find(
      (variant) =>
        String(getId(variant)) === String(selectedVariantId)
    ) || null;
  }, [productVariants, selectedVariantId]);

  const productName =
    product?.name ||
    product?.productName ||
    "";

  const productPrice = Number(
    apiVariant?.price ??
    apiVariant?.sellingPrice ??
    apiVariant?.salePrice ??
    0
  );

  const productUnit =
    apiVariant?.packSizeLabel ||
    apiVariant?.variantName ||
    apiVariant?.name ||
    apiVariant?.unit ||
    "";

  const productImage =
    product?.imageUrl ||
    product?.image ||
    product?.thumbnail ||
    product?.images?.[0]?.url ||
    "";

  const variantId = getId(apiVariant);

  // -----------------------------------------
  // 3. PLAN DETAILS
  // -----------------------------------------

  const selectedPlan =
    subscribeData.planLengths?.find(
      (plan) => plan.id === activePlan
    ) || subscribeData.planLengths?.[0];

  const planDays =
    Number(selectedPlan?.days) ||
    Number.parseInt(selectedPlan?.label, 10) ||
    30;

  // -----------------------------------------
  // 4. PRICE CALCULATION
  // -----------------------------------------

  const currentBaseTotal =
    quantity * productPrice * planDays;

  const localDiscount = 0;

  const localFinalTotal = Math.max(
    0,
    currentBaseTotal - localDiscount
  );

  const discount = Number(
    backendQuote?.discountAmount ??
    backendQuote?.discount ??
    localDiscount
  );

  const currentFinalTotal = Number(
    backendQuote?.netAmount ??
    backendQuote?.finalTotal ??
    backendQuote?.totalAmount ??
    backendQuote?.total ??
    localFinalTotal
  );

  // -----------------------------------------
  // 5. FETCH CUSTOMER ADDRESS
  // -----------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchAddresses = async () => {
      try {
        const response = await apiRequest("/addresses");

        console.log("Address API response:", response);

        const result = unwrapResponse(response);

        const addresses = Array.isArray(result)
          ? result
          : result?.addresses ||
            result?.items ||
            result?.data?.addresses ||
            [];

        const defaultAddress =
          addresses.find(
            (address) =>
              address.isDefault && address.isActive !== false
          ) ||
          addresses.find(
            (address) => address.isActive !== false
          ) ||
          addresses[0];

        if (isMounted && defaultAddress) {
          setAddressId(getId(defaultAddress));
        }
      } catch (err) {
        console.error("Address fetch error:", err);
      }
    };

    fetchAddresses();

    return () => {
      isMounted = false;
    };
  }, []);

  // -----------------------------------------
  // 6. RESET QUOTE WHEN FORM CHANGES
  // -----------------------------------------

  useEffect(() => {
    setBackendQuote(null);
    setError("");
  }, [quantity, activePlan, billingMethod, startDate]);

  
  // -----------------------------------------
  // 7. CALCULATE SUBSCRIPTION
  // -----------------------------------------

  const handleCalculate = async () => {
    try {
      setCalculating(true);
      setError("");
      setSuccess("");
      setBackendQuote(null);

      if (!product || !variantId) {
        setError("Please select a valid product variant.");
        return;
      }

      if (productPrice <= 0) {
        setError("Product price is not available.");
        return;
      }

      const payload = {
        durationDays: Number(planDays),
        frequency: "DAILY",

        billingPreference:
          billingMethod === "wallet"
            ? "DAILY_WALLET"
            : "PREPAY_FULL",

        items: [
          {
            variantId: variantId,
            dailyQuantity: Number(quantity),
            unitPrice: Number(productPrice),
          },
        ],
      };

      console.log(
        "Calculate subscription payload:",
        JSON.stringify(payload, null, 2)
      );

      const response = await calculateSubscription(payload);

      const result = unwrapResponse(response);

      console.log(
        "Subscription calculation response:",
        result
      );

      if (!result) {
        throw new Error(
          "Invalid subscription calculation response."
        );
      }

      setBackendQuote(result);

    } catch (err) {
      console.error(
        "Subscription calculation error:",
        err
      );

      setError(
        err?.message ||
        "Unable to calculate subscription. Please try again."
      );

    } finally {
      setCalculating(false);
    }
  };


 

 
  // -----------------------------------------
  // 8. CREATE SUBSCRIPTION
  // -----------------------------------------

  const handleConfirmPlan = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (!product || !variantId) {
        setError("Product or selected variant is missing.");
        return;
      }

      if (!addressId) {
        setError(
          "Please add a delivery address before subscribing."
        );

        navigate("/DeliveryAddress");
        return;
      }

      if (!startDate) {
        setError("Please select a subscription start date.");
        return;
      }

      const selectedDate = new Date(
        `${startDate}T00:00:00`
      );

      const minimumDate = getMinimumStartDate();

      if (selectedDate < minimumDate) {
        setError(
          "Please select a start date at least 28 hours in advance."
        );
        return;
      }

      if (productPrice <= 0) {
        setError("Product price is not available.");
        return;
      }

      const payload = {
        addressId: addressId,
        startsOn: startDate,
        durationDays: Number(planDays),
        frequency: "DAILY",

        billingPreference:
          billingMethod === "wallet"
            ? "DAILY_WALLET"
            : "PREPAY_FULL",

        items: [
          {
            variantId: variantId,
            dailyQuantity: Number(quantity),
            unitPrice: Number(productPrice),
          },
        ],
      };

      console.log(
        "Create subscription payload:",
        JSON.stringify(payload, null, 2)
      );

      const response = await createSubscription(payload);

      console.log(
        "Subscription created:",
        response
      );

      setSuccess(
        "Your subscription has been created successfully!"
      );

      setTimeout(() => {
        navigate("/my-plans", {
          state: {
            subscriptionCreated: true,
          },
        });
      }, 1200);

    } catch (err) {
      console.error(
        "Create subscription error:",
        err
      );

      setError(
        err?.message ||
        "Subscription creation failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };


  // -----------------------------------------
  // 9. DATE CALENDAR HELPERS
  // -----------------------------------------

  const calendarDays = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate();

  const calendarFirstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  ).getDay();

  const isDateDisabled = (day) => {
    const date = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day
    );

    date.setHours(0, 0, 0, 0);

    return date < minimumStartDate;
  };

  // -----------------------------------------
  // 10. LOADING STATE
  // -----------------------------------------

  if (productLoading) {
    return (
      <div className="min-h-screen bg-[#FCFAF4] flex flex-col items-center justify-center">
        <Loader2
          size={35}
          className="animate-spin text-[#295E48]"
        />

        <p className="mt-3 text-sm text-gray-600">
          Loading product details...
        </p>
      </div>
    );
  }

  // -----------------------------------------
  // 11. PRODUCT ERROR STATE
  // -----------------------------------------

  if (productError || !product) {
    return (
      <div className="min-h-screen bg-[#FCFAF4] flex flex-col items-center justify-center px-4">
        <p className="text-red-600 text-center mb-4">
          {productError || "Product not found."}
        </p>

        <button
          onClick={() => navigate(-1)}
          className="bg-[#295E48] text-white px-5 py-2 rounded-lg"
        >
          Go Back
        </button>
      </div>
    );
  }

  // -----------------------------------------
  // 12. VARIANT ERROR STATE
  // -----------------------------------------

  if (!apiVariant) {
    return (
      <div className="min-h-screen bg-[#FCFAF4] flex flex-col items-center justify-center px-4">
        <p className="text-red-600 text-center mb-4">
          Selected variant is not available in the latest product data.
          Please select the variant again.
        </p>

        <button
          onClick={() => navigate(-1)}
          className="bg-[#295E48] text-white px-5 py-2 rounded-lg"
        >
          Go Back
        </button>
      </div>
    );
  }

  // -----------------------------------------
  // 13. UI
  // -----------------------------------------

  return (
    <div className="min-h-screen bg-[#FCFAF4] font-sans text-gray-900 pb-8">
      <div className="max-w-7xl mx-auto px-4 md:px-8">

        {/* Header */}
        <div className="mb-8 text-left">
          <div className="flex items-center justify-between">
            <h1
              style={{
                marginBottom: "-6px",
                lineHeight: "1.1",
                fontSize: "40px",
              }}
              className="font-bold tracking-tight !text-[#1b462e]"
            >
              Subscribe
            </h1>

            <button
              onClick={() => navigate("/my-plans")}
              className="px-4 py-2 mt-8 rounded-lg bg-[#FFF4CC] border border-[#E8D99B] text-[#1b462e] text-sm font-semibold hover:bg-[#FCEBAA] transition-colors"
            >
              My Plans
            </button>
          </div>

          <p
            style={{ marginTop: "6px", lineHeight: "1.2" }}
            className="text-gray-500 text-sm"
          >
            Choose your quantity, plan length and billing preference.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Product Card */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 flex-shrink-0 bg-[#F4EFE6] rounded-xl flex items-center justify-center relative overflow-hidden">
                  {productImage ? (
                    <img
                      src={productImage}
                      alt={productName}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="text-3xl">🥛</div>
                  )}
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-base truncate">
                    {productName}
                  </h3>

                  <p className="text-gray-500 text-sm mt-0.5">
                    ₹{productPrice} per {productUnit}
                  </p>
                </div>
              </div>

              {/* Quantity Selector */}
              <div className="flex flex-shrink-0 items-center border border-gray-200 rounded-full px-3 py-1.5 bg-white">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                  className="text-gray-500 hover:text-gray-900 p-1"
                >
                  <Minus size={16} />
                </button>

                <span className="w-8 text-center font-medium text-sm">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((previous) => previous + 1)
                  }
                  className="text-gray-500 hover:text-gray-900 p-1"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Plan Length */}
            <div>
              <h4 className="font-bold text-sm mb-3 text-left text-[#1b462e]">
                Plan length
              </h4>

              <div className="flex flex-wrap gap-3">
                {subscribeData.planLengths.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setActivePlan(plan.id)}
                    className={`px-5 py-2 rounded-full text-sm font-medium transition-colors border ${
                      activePlan === plan.id
                        ? "bg-[#295E48] text-white border-[#295E48]"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {plan.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Date */}
            <div>
              <h4 className="font-bold mb-3 uppercase tracking-wide text-xs text-left text-[#1b462e]">
                Start date
              </h4>

              <div className="relative">
                <div className="relative">
                  <input
                    type="text"
                    readOnly
                    value={startDate}
                    placeholder="Select start date"
                    onClick={() => setShowCalendar(!showCalendar)}
                    className="w-full bg-white border border-gray-200 rounded-xl py-3 px-4 pr-12 text-sm text-gray-700 outline-none focus:border-[#295E48] cursor-pointer"
                  />

                  <Calendar
                    size={18}
                    onClick={() => setShowCalendar(!showCalendar)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                  />
                </div>

                {/* Custom Calendar */}
                {showCalendar && (
                  <div className="absolute top-full left-0 mt-2 z-50 w-full max-w-[320px] bg-white rounded-2xl shadow-xl border border-gray-200 p-4">

                    <div className="flex justify-between items-center mb-4">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonth(
                            new Date(
                              calendarMonth.getFullYear(),
                              calendarMonth.getMonth() - 1,
                              1
                            )
                          )
                        }
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <span className="font-bold text-[#1b462e]">
                        {calendarMonth.toLocaleDateString("en-IN", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonth(
                            new Date(
                              calendarMonth.getFullYear(),
                              calendarMonth.getMonth() + 1,
                              1
                            )
                          )
                        }
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400 mb-2">
                      {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(
                        (day) => (
                          <div key={day}>{day}</div>
                        )
                      )}
                    </div>

                    <div className="grid grid-cols-7 gap-y-2 text-center">
                      {Array.from(
                        { length: calendarFirstDay },
                        (_, index) => (
                          <div key={`empty-${index}`} />
                        )
                      )}

                      {Array.from(
                        { length: calendarDays },
                        (_, index) => index + 1
                      ).map((day) => {
                        const selectedDate = new Date(
                          calendarMonth.getFullYear(),
                          calendarMonth.getMonth(),
                          day
                        );

                        const dateValue = formatDate(selectedDate);
                        const isSelected = startDate === dateValue;
                        const disabled = isDateDisabled(day);

                        return (
                          <button
                            key={day}
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              setStartDate(dateValue);
                              setShowCalendar(false);
                            }}
                            className={`h-9 w-9 mx-auto rounded-full text-sm transition-colors ${
                              isSelected
                                ? "bg-[#1b462e] text-white"
                                : disabled
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-gray-700 hover:bg-green-100"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-3 pt-3 border-t text-xs text-gray-500">
                      Earliest available date:{" "}
                      {formatDate(minimumStartDate)}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Billing Options */}
            <div>
              <h4 className="font-bold text-sm mb-3 text-left text-[#1b462e]">
                Billing
              </h4>

              <div className="space-y-3">
                {subscribeData.billingOptions.map((option) => (
                  <div
                    key={option.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setBillingMethod(option.id)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" ||
                        event.key === " "
                      ) {
                        event.preventDefault();
                        setBillingMethod(option.id);
                      }
                    }}
                    className={`p-4 rounded-xl border cursor-pointer flex items-start gap-3 transition-colors ${
                      billingMethod === option.id
                        ? "border-[#295E48] bg-[#F8FCF9]"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center ${
                        billingMethod === option.id
                          ? "border-[#295E48]"
                          : "border-gray-300"
                      }`}
                    >
                      {billingMethod === option.id && (
                        <div className="w-2.5 h-2.5 bg-[#295E48] rounded-full" />
                      )}
                    </div>

                    <div>
                      <h5 className="text-sm font-bold text-left text-gray-900">
                        {option.title}
                      </h5>

                      <p className="text-xs text-gray-500 mt-1">
                        {option.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Alert Box */}
            <div className="bg-[#EEF5F1] p-4 rounded-xl flex items-start gap-3 text-[#295E48]">
              <PenLine size={18} className="mt-0.5 flex-shrink-0" />

              <p className="text-sm font-medium">
                {subscribeData.alertMessage}
              </p>
            </div>
          </div>

          {/* Right Column - Plan Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-8">
              <h3 className="font-bold text-lg mb-6 text-left">
                Plan summary
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between text-gray-600 gap-3">
                  <span>
                    {quantity} × ₹{productPrice} × {planDays} days
                  </span>

                  <span className="font-medium text-gray-900">
                    ₹{currentBaseTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between text-gray-500">
                  <span>Plan discount</span>

                  <span className="font-medium text-[#295E48]">
                    − ₹{discount.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex justify-between pt-4 border-t border-gray-100 font-bold text-base mt-2">
                  <span>Plan value</span>

                  <span>
                    ₹{currentFinalTotal.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Calculate Subscription */}
              <button
                type="button"
                onClick={handleCalculate}
                disabled={calculating || loading}
                className="w-full border border-[#295E48] text-[#295E48] font-semibold py-3 rounded-xl mt-6 hover:bg-[#F8FCF9] disabled:opacity-50"
              >
                {calculating
                  ? "Calculating..."
                  : "Calculate Subscription"}
              </button>

              {/* Confirm Subscription */}
              <button
                type="button"
                onClick={handleConfirmPlan}
                disabled={loading || calculating}
                className="w-full bg-[#295E48] hover:bg-[#1e4534] text-white font-medium py-3.5 rounded-xl mt-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Creating Subscription..."
                  : "Confirm Subscription"}
              </button>

              {error && (
                <p className="text-sm text-red-600 mt-3">
                  {error}
                </p>
              )}

              {success && (
                <p className="text-sm text-green-700 mt-3">
                  {success}
                </p>
              )}

              {!addressId && (
                <p className="text-xs text-orange-600 mt-3">
                  Delivery address is required to create a subscription.
                </p>
              )}

              <p className="text-center text-xs text-gray-500 mt-3">
                {planDays} days • {quantity} packets per day
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-20 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
          <p>Arogita · Freshness, delivered daily.</p>

          <div className="flex gap-4">
            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="hover:text-gray-800 transition-colors"
            >
              Help & support
            </a>

            <span>·</span>

            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="hover:text-gray-800 transition-colors"
            >
              Your privacy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
