
import React, { useState, useEffect } from "react";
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

const PromoBannerSVG = () => (
  <svg
    className="promo-svg-art"
    viewBox="0 0 646 220"
    xmlns="http://www.w3.org/2000/svg"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="banner-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#edf8dc" />
        <stop offset="100%" stopColor="#c8e6a5" />
      </linearGradient>
    </defs>

    <rect width="646" height="220" fill="url(#banner-sky)" />
    <circle cx="535" cy="48" r="27" fill="#fff0ad" />

    <g fill="#ffffff" opacity="0.85">
      <ellipse cx="120" cy="48" rx="38" ry="13" />
      <ellipse cx="145" cy="43" rx="25" ry="17" />
      <ellipse cx="170" cy="49" rx="30" ry="12" />
      <ellipse cx="390" cy="70" rx="30" ry="11" />
      <ellipse cx="414" cy="64" rx="22" ry="15" />
    </g>

    <path
      d="M0 145 Q130 75 260 145 T520 130 T646 130 V220 H0Z"
      fill="#91c66d"
    />
    <path
      d="M0 170 Q150 115 300 165 T646 150 V220 H0Z"
      fill="#69a957"
    />
    <path
      d="M0 190 Q160 160 320 190 T646 180 V220 H0Z"
      fill="#4d9148"
    />

    <g transform="translate(280 38)">
      <path
        d="M25 20 L115 20 L105 155 Q103 170 88 170 H52 Q37 170 35 155Z"
        fill="#ffffff"
        opacity="0.95"
        stroke="#c7d7bd"
        strokeWidth="4"
      />
      <path
        d="M30 70 Q70 55 110 70 L105 155 Q103 170 88 170 H52 Q37 170 35 155Z"
        fill="#f9fff1"
      />
      <path
        d="M70 0 L70 110"
        stroke="#d8eea8"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="70" cy="110" r="9" fill="#1b4d32" />
      <path d="M70 110 Q50 80 42 105 Q50 125 70 110Z" fill="#75ad58" />
      <path d="M70 110 Q90 80 98 105 Q90 125 70 110Z" fill="#75ad58" />
    </g>

    <g fill="#1b4d32">
      <path d="M35 190 Q0 140 48 150 Q60 170 35 190Z" />
      <path d="M610 190 Q580 140 630 150 Q640 170 610 190Z" />
    </g>
  </svg>
);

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

  // Fetch Dairy Store products from backend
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

    // Debounce search API calls
    const timer = setTimeout(() => {
      fetchDairyStore();
    }, 400);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  // Navigate to existing AddMoney page
  const handleAddMoney = () => {
    navigate("/AddMoney");
  };

  // Wallet balance from backend
  const walletBalance = Number(
    dashboard?.walletBalance?.balance ?? 0
  );

  const tomorrow = dashboard?.tomorrowDelivery;
  const subscription = dashboard?.activeSubscription;
  const planSummary = tomorrow?.planSummary;

  const banner = dashboard?.activeBanners?.[0];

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

  const handleChangeQty = () => {
    if (isPaused || !tomorrow?.cutoff?.canModify) return;

    setMilkQty((prev) => (prev >= 5 ? 1 : prev + 1));
  };

  const handlePause = () => {
    setIsPaused((prev) => !prev);
  };

  // Local cart counter
  const handleAddProduct = (product) => {
  navigate("/Basket", {
    state: {
      productId: product.id,
      product: product,
      quantity: 1,
    },
  });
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
        <header className="mb-4 text-left flex flex-col !gap-0">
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

          {/* Promotional Banner */}
          <div className="promo-banner">
            <div className="promo-art-wrapper">
              <PromoBannerSVG />
            </div>

            <div className="promo-content-box">
              <span className="promo-label">
                {banner?.subtitle || DASHBOARD_DATA.banner.label}
              </span>

              <h2>
                {banner?.title || DASHBOARD_DATA.banner.title}
              </h2>

              <p>
                {banner?.subtitle || DASHBOARD_DATA.banner.description}
              </p>

              <button
                onClick={() => {
                  if (banner?.targetUrl) {
                    window.location.href = banner.targetUrl;
                  } else {
                    document
                      .getElementById("shop-dairy-section")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                className="shop-now-btn"
              >
                {DASHBOARD_DATA.banner.buttonText}
              </button>
            </div>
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

              <div className="flex justify-between items-start mt-3.5">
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

                <div className="text-[22px] font-bold">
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
            className="flex-1 border-none outline-none text-[13px] text-[#1e2420] bg-transparent placeholder-[#8c948e]"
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

        {/* Shop Dairy - Database Products */}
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
                onClick={() => setSearchQuery((prev) => prev + " ")}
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

                return (
                  <div
                    key={product.id}
                    className="bg-white border border-[#eceae2] rounded-2xl p-4 flex flex-col justify-between shadow-2xs"
                  >
                    {/* Product Image */}
                    <div className="w-[118px] h-[118px] bg-[#f3efe6] rounded-2xl mx-auto mb-4 flex items-center justify-center overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-contain"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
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

                      {product.stockStatus === "COMING_SOON" && (
                        <p className="text-[11px] text-orange-600 font-semibold mt-2">
                          Coming soon
                        </p>
                      )}
                    </div>

                    {/* Price and Add to Cart */}
                    <div className="flex justify-between items-center mt-4 gap-2">
                      <span className="text-base font-bold text-[#1e2420]">
                        ₹{Number(product.startingPrice || 0).toLocaleString("en-IN")}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleAddProduct(product.id)}
                        disabled={outOfStock}
                        title={
                          outOfStock
                            ? "Product out of stock"
                            : "Add to cart"
                        }
                        className="bg-[#FFF1B8] text-black px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-semibold hover:bg-[#FFE58A] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus size={15} />

                        {outOfStock
                          ? "Unavailable"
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

      {/* Promotional Banner CSS */}
      <style>{`
        .promo-banner {
          background: #d8eea8;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(27, 77, 50, 0.06);
          display: flex;
          flex-direction: column;
          border: 1px solid #c2e294;
          min-height: 295px;
        }

        .promo-art-wrapper {
          width: 100%;
          height: 150px;
          overflow: hidden;
        }

        .promo-svg-art {
          width: 100%;
          height: 150px;
          display: block;
        }

        .promo-content-box {
          padding: 20px 24px;
          background-color: #d8eea8;
        }

        .promo-label {
          font-size: 12px;
          font-weight: 700;
          color: #1b4d32;
        }

        .promo-content-box h2 {
          font-size: 22px;
          font-weight: 800;
          color: #1b4d32;
          margin: 4px 0 6px;
          line-height: 1.2;
        }

        .promo-content-box p {
          font-size: 13px;
          color: #3b5c32;
          margin-bottom: 16px;
        }

        .shop-now-btn {
          background: #1b4d32;
          color: white;
          border: none;
          padding: 9px 18px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        .shop-now-btn:hover {
          background: #266b44;
        }
      `}</style>
    </div>
  );
}
