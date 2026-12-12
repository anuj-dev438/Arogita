
import React, { useState, useEffect, useCallback } from "react";
import { MapPin, Leaf, Search, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { DASHBOARD_DATA } from "../../Data/dashboarddata";
import { getDashboardHome } from "../../services/dashboardService";
import { getDairyStore } from "../../services/productService";

// Safely unwrap API response
const unwrapResponse = (response) => {
  let result = response;

  if (result?.data !== undefined) {
    result = result.data;
  }

  if (result?.data !== undefined) {
    result = result.data;
  }

  if (result?.success === false) {
    throw new Error(
      result?.error?.message || result?.message || "Request failed"
    );
  }

  return result;
};

const getErrorMessage = (err) =>
  err?.response?.data?.error?.message ||
  err?.response?.data?.message ||
  err?.message ||
  "Something went wrong. Please try again.";

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

export default function Dashboard1() {
  const navigate = useNavigate();

  // Dashboard states
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Dairy Store states
  const [products, setProducts] = useState([]);
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [storeRetry, setStoreRetry] = useState(0);

  // Other states
  const [cart, setCart] = useState({});
  const [milkQty, setMilkQty] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  // Fetch dashboard data
  useEffect(() => {
    let ignore = false;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDashboardHome();
        const homeData = unwrapResponse(response);

        if (!homeData) {
          throw new Error("Unable to load dashboard");
        }

        if (!ignore) {
          setDashboard(homeData);

          const quantity =
            homeData.activeSubscription?.items?.reduce(
              (total, item) =>
                total + (Number(item.dailyQuantity) || 0),
              0
            ) || 1;

          setMilkQty(quantity);

          setIsPaused(
            String(
              homeData.activeSubscription?.status || ""
            ).toLowerCase() === "paused"
          );
        }
      } catch (err) {
        console.error("Dashboard API Error:", err);

        if (!ignore) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  // Fetch Dairy Store products
  useEffect(() => {
    let ignore = false;

    const fetchDairyStore = async () => {
      try {
        setStoreLoading(true);
        setStoreError("");

        const response = await getDairyStore("all", searchQuery);
        const storeData = unwrapResponse(response);

        const backendProducts = Array.isArray(storeData?.products)
          ? storeData.products
          : [];

        if (!ignore) {
          setProducts(backendProducts);
        }
      } catch (err) {
        console.error("Dairy Store API Error:", err);

        if (!ignore) {
          setStoreError(getErrorMessage(err));
          setProducts([]);
        }
      } finally {
        if (!ignore) {
          setStoreLoading(false);
        }
      }
    };

    const timer = setTimeout(fetchDairyStore, 400);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchQuery, storeRetry]);

  // Navigation
  const handleAddMoney = () => {
    navigate("/AddMoney");
  };

  const handleShopNavigation = () => {
    navigate("/shop");
  };

  const handleAddProduct = (product) => {
    navigate("/Basket", {
      state: {
        productId: product.id,
        product,
        quantity: 1,
      },
    });
  };

  const handleRetryStore = () => {
    setStoreRetry((prev) => prev + 1);
  };

  // Dashboard data
  const walletBalance = Number(
    dashboard?.walletBalance?.balance ?? 0
  );

  const tomorrow = dashboard?.tomorrowDelivery;
  const subscription = dashboard?.activeSubscription;
  const planSummary = tomorrow?.planSummary;

  const deliveryItems = tomorrow?.items || [];

  const deliveryQuantity = deliveryItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  const deliveryProductName =
    tomorrow?.itemsSummary ||
    subscription?.items
      ?.map(
        (item) =>
          `${item.dailyQuantity} × ${item.productName}`
      )
      .join(", ") ||
    "No delivery scheduled";

  const deliveryPrice = tomorrow?.totalAmount ?? 0;

  const cutoffText =
    tomorrow?.cutoff?.timeLeftFormatted ||
    "Cutoff information unavailable";

  const deliveryDate = tomorrow?.scheduledFor
    ? formatDate(tomorrow.scheduledFor)
    : "Not scheduled";

  const address =
    tomorrow?.deliveryAddress?.displayLine ||
    dashboard?.addressIndicator ||
    "No delivery address available";

  // Change quantity
  const handleChangeQty = () => {
    if (isPaused || !tomorrow?.cutoff?.canModify) return;

    setMilkQty((prev) => (prev >= 5 ? 1 : prev + 1));
  };

  // Pause / Resume
  const handlePause = () => {
    setIsPaused((prev) => !prev);
  };

  // Dashboard loading
  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbfaf4] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#dce8e0] border-t-[#2e6445] mx-auto" />

          <p className="mt-3 text-sm text-[#2e6445] font-semibold">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Dashboard error
  if (error) {
    return (
      <div className="min-h-screen bg-[#fbfaf4] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-6 max-w-md w-full text-center border border-[#eceae2]">
          <h2 className="text-lg font-bold text-red-600">
            Unable to load dashboard
          </h2>

          <p className="text-sm text-gray-600 mt-2">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-[#2e6445] text-white px-6 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fbfaf4] min-h-screen py-7 sm:px-4 px-2 md:px-10 font-sans text-[#1e2420]">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="mb-4 text-left">
          <h1 className="!m-0 !p-0 !text-[24px] md:!text-[30px] !font-bold !tracking-tight !text-[#17452F] !leading-[30px]">
            Home
          </h1>

          <p className="!m-0 !mt-1 !p-0 !text-[13px] !text-[#7c857e] !font-semibold !leading-[16px]">
            {dashboard?.greeting || "Welcome"},{" "}
            {dashboard?.userName || "Guest"}
          </p>
        </header>

        {/* Hero Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-5">

          {/* Promotional Banner - SVG completely removed */}
          <div
            onClick={handleShopNavigation}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleShopNavigation();
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="Visit Aarogita Dairy Shop"
            className="w-full min-h-[250px] overflow-hidden rounded-[20px] cursor-pointer"
          >
            <img
              src="/Images/cowbanner.png"
              alt="Aarogita Fresh Dairy Products"
              className="w-full h-full min-h-[250px] object-cover rounded-[20px] hover:scale-[1.02] transition-transform duration-300"
              loading="lazy"
            />
          </div>

          {/* Tomorrow Delivery Card */}
          <div
            className={`rounded-[20px] p-5 text-white flex flex-col justify-between transition-colors duration-200 ${
              isPaused ? "bg-[#47554d]" : "bg-[#2e6445]"
            }`}
          >
            <div>
              <span className="inline-block bg-white/15 text-[#e3efe8] text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full">
                {tomorrow?.displayDeliveryTime ||
                  (tomorrow?.hasDelivery
                    ? deliveryDate
                    : "NO UPCOMING DELIVERY")}
              </span>

              <div className="flex justify-between items-start mt-3.5 gap-2">
                <div>
                  <h3 className="text-lg font-bold">
                    {tomorrow?.hasDelivery
                      ? deliveryProductName
                      : "No delivery scheduled"}
                  </h3>

                  <p className="text-xs text-[#cfe0d6] mt-1.5">
                    {tomorrow?.oneTimeItemsSummary || ""}
                  </p>

                  <p className="text-xs text-[#cfe0d6] mt-3">
                    {tomorrow?.hasDelivery ? deliveryDate : ""}
                  </p>
                </div>

                <div className="text-[22px] font-bold whitespace-nowrap">
                  ₹{Number(deliveryPrice).toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            <div>
              <div className="bg-[#122e1e]/45 rounded-xl p-3.5 mt-4">
                <p className="text-[12.5px] font-semibold text-[#f0f7f3]">
                  {tomorrow?.cutoff?.cutoffTimeFormatted ||
                    "Delivery modification cutoff unavailable"}
                </p>

                <span className="inline-block text-[11.5px] font-semibold text-yellow-400 mt-1.5">
                  {cutoffText}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mt-3.5">
                <button
                  onClick={handlePause}
                  disabled={!subscription}
                  className="bg-white text-[#1e2420] border-none py-[11px] rounded-[10px] text-[13px] font-bold cursor-pointer hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                  {isPaused ? "Resume" : "Pause"}
                </button>

                <button
                  onClick={handleChangeQty}
                  disabled={
                    isPaused || !tomorrow?.cutoff?.canModify
                  }
                  className="bg-[#dce8e0] text-[#214932] border-none py-[11px] rounded-[10px] text-[13px] font-bold cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                >
                  Change qty
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Delivery Address */}
        <div className="flex items-center gap-2 mt-4 text-[12.5px] font-semibold text-[#252b27]">
          <MapPin size={16} className="text-[#2e6445]" />
          <span>{address}</span>
        </div>

        {/* Stats Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4">
          <div className="bg-white border border-[#eceae2] rounded-[14px] p-5 text-center shadow-2xs">
            <h3 className="text-[21px] font-bold text-[#2e6445]">
              ₹{walletBalance.toLocaleString("en-IN")}
            </h3>

            <p className="text-[11.5px] text-[#828a84] mt-1">
              Wallet balance
            </p>
          </div>

          <div className="bg-white border border-[#eceae2] rounded-[14px] p-5 text-center shadow-2xs">
            <h3 className="text-[21px] font-bold text-[#2e6445]">
              {planSummary?.planEndsFormatted || "—"}
            </h3>

            <p className="text-[11.5px] text-[#828a84] mt-1">
              Plan ends
            </p>
          </div>

          <div className="bg-white border border-[#eceae2] rounded-[14px] p-5 text-center shadow-2xs">
            <h3 className="text-[21px] font-bold text-[#2e6445]">
              {planSummary?.daysRemaining ?? "—"}
            </h3>

            <p className="text-[11.5px] text-[#828a84] mt-1">
              Plan remaining (days)
            </p>
          </div>
        </section>

        {/* Add Money */}
        <div className="mt-3.5 text-left">
          <button
            type="button"
            onClick={handleAddMoney}
            className="bg-[#e4efe8] text-[#2e6445] border-none rounded-[10px] py-2.5 px-11 text-[12.5px] font-bold cursor-pointer hover:bg-[#d5e6dc] transition-colors"
          >
            + Add money
          </button>
        </div>

        {/* Offer Strip */}
        <div className="mt-4 bg-[#f6eedc] rounded-[10px] p-3.5 flex items-center gap-2.5 text-xs text-[#4f5448]">
          <Leaf size={16} className="text-[#2e6445] shrink-0" />

          <span>
            {DASHBOARD_DATA.offer.text} · Code{" "}
            <strong className="font-semibold">
              {DASHBOARD_DATA.offer.code}
            </strong>.
          </span>
        </div>

        {/* Search Bar */}
        <div className="mt-4 bg-white border border-[#e7e5dd] rounded-xl p-1.5 pl-3.5 flex items-center gap-2.5 shadow-2xs">
          <Search size={18} className="text-[#7c857e]" />

          <input
            type="text"
            placeholder={DASHBOARD_DATA.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-0 border-none outline-none text-[13px] text-[#1e2420] bg-transparent placeholder-[#8c948e]"
          />

          <button
            type="button"
            onClick={() => {
              document
                .getElementById("shop-dairy-section")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="bg-[#2e6445] text-white border-none rounded-lg py-2.5 px-6 text-[12.5px] font-semibold cursor-pointer"
          >
            Search
          </button>
        </div>

        {/* Shop Dairy */}
        <section id="shop-dairy-section" className="mt-6">
          <h2 className="!text-[19px] !font-bold !text-[#17452F] !mb-3 !opacity-100 !text-left">
            Shop dairy
          </h2>

          {/* Product Loading */}
          {storeLoading && (
            <div className="bg-white rounded-xl p-8 text-center border border-[#eceae2]">
              <div className="animate-spin rounded-full h-9 w-9 border-4 border-[#dce8e0] border-t-[#2e6445] mx-auto" />

              <p className="text-sm text-[#2e6445] font-semibold mt-3">
                Loading dairy products...
              </p>
            </div>
          )}

          {/* Product API Error */}
          {!storeLoading && storeError && (
            <div className="bg-white rounded-xl p-6 text-center border border-red-100">
              <p className="text-sm text-red-600 font-semibold">
                Unable to load dairy products
              </p>

              <p className="text-xs text-gray-500 mt-2">
                {storeError}
              </p>

              <button
                type="button"
                onClick={handleRetryStore}
                className="mt-3 bg-[#2e6445] text-white px-5 py-2 rounded-lg text-xs font-semibold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Product Cards */}
          {!storeLoading && !storeError && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {products.map((product) => {
                const outOfStock =
                  product.stockStatus === "OUT_OF_STOCK" ||
                  product.inStock === false;

                const comingSoon =
                  product.stockStatus === "COMING_SOON";

                return (
                  <div
                    key={product.id}
                    className="bg-white border border-[#eceae2] rounded-2xl p-4 flex flex-col justify-between shadow-2xs"
                  >
                    {/* Product Image */}
                    <div className="w-full h-[180px] bg-[#f3efe6] rounded-2xl mb-4 flex items-center justify-center overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name || "Dairy product"}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.parentElement.classList.add(
                              "image-fallback"
                            );
                          }}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-[#2e6445]">
                          <Leaf size={30} />
                          <span className="text-[10px] font-semibold mt-1">
                            Aarogita
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div>
                      <h3 className="text-[15px] font-bold text-[#17452F]">
                        {product.name}
                      </h3>

                      <p className="text-[11.5px] text-[#7c857e] mt-0.5">
                        {product.packSizeLabel || "Standard pack"}
                      </p>

                      <p className="text-[11px] text-[#8f9691] mt-0.5">
                        {product.subtitle ||
                          product.badge ||
                          product.categoryName ||
                          ""}
                      </p>

                      {product.categoryName && (
                        <span className="inline-block mt-2 bg-[#eaf3ec] text-[#2e6445] text-[10px] font-semibold px-2 py-1 rounded-full">
                          {product.categoryName}
                        </span>
                      )}

                      {outOfStock && (
                        <p className="text-[11px] text-red-600 font-semibold mt-2">
                          Out of stock
                        </p>
                      )}

                      {comingSoon && (
                        <p className="text-[11px] text-orange-600 font-semibold mt-2">
                          Coming soon
                        </p>
                      )}
                    </div>

                    {/* Price and Add to Cart */}
                    <div className="flex justify-between items-center mt-4 gap-2">
                      <span className="text-base font-bold text-[#1e2420]">
                        ₹
                        {Number(
                          product.startingPrice || 0
                        ).toLocaleString("en-IN")}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleAddProduct(product)}
                        disabled={outOfStock || comingSoon}
                        title={
                          outOfStock || comingSoon
                            ? "Product unavailable"
                            : "Add to cart"
                        }
                        className="bg-[#FFF1B8] text-black px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-semibold hover:bg-[#FFE58A] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus size={15} />
                        {outOfStock
                          ? "Unavailable"
                          : comingSoon
                          ? "Coming Soon"
                          : cart[product.id]
                          ? `Added (${cart[product.id]})`
                          : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* No Products */}
              {products.length === 0 && (
                <div className="col-span-full bg-white rounded-xl border border-[#eceae2] p-8 text-center">
                  <p className="text-sm font-semibold text-[#2e6445]">
                    No products found.
                  </p>

                  <p className="text-xs text-gray-500 mt-1">
                    Try searching with another product name.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
