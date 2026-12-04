
import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { footerData } from "../../Data/data";
import { getProductDetails } from "../../services/productService";
import { addToCart } from "../../services/cart";

// Get product ID
const getProductId = (product) => {
  return (
    product?.id ||
    product?.productId ||
    product?._id ||
    ""
  );
};

// Get variant ID
const getVariantId = (variant) => {
  return (
    variant?.id ||
    variant?.variantId ||
    variant?._id ||
    ""
  );
};




// Extract product from API response
const extractProduct = (response) => {
  if (!response || typeof response !== "object") {
    return null;
  }

  let result = response.data;

  for (let i = 0; i < 3; i++) {
    if (!result || typeof result !== "object") {
      return null;
    }

    if (getProductId(result)) {
      return result;
    }

    if (result.data && typeof result.data === "object") {
      result = result.data;
      continue;
    }

    if (result.product && typeof result.product === "object") {
      result = result.product;
      continue;
    }

    break;
  }

  return getProductId(result) ? result : null;
};

// Get readable API error
const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error?.message ||
    error?.message ||
    "Unable to load product details."
  );
};

const ProductDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const routeParams = useParams();

  // Product received from DairyStore
  const selectedProduct = location.state?.product;

  // Product ID
  const productId =
    routeParams.id ||
    routeParams.productId ||
    location.state?.productId ||
    getProductId(selectedProduct);

  const [product, setProduct] = useState(null);
  const [selectedPack, setSelectedPack] = useState("");

  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  // Fetch product details
  useEffect(() => {
    let isMounted = true;

    const fetchProductDetails = async () => {
      if (!productId) {
        setProduct(null);
        setError(
          "Product ID missing. Please open this page from Dairy Store."
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setSelectedPack("");

        console.log("Product Details Request ID:", productId);

        // Try fetching complete product details from API
        let apiProduct = null;

        try {
          const response = await getProductDetails(productId);

          console.log("Raw Product API Response:", response);

          apiProduct = extractProduct(response);

          console.log("Extracted Product Details:", apiProduct);
        } catch (apiError) {
          console.error("Product Details API Error:", apiError);
        }

        // Use API product if valid, otherwise use DairyStore product
        const productDetails =
          apiProduct && getProductId(apiProduct)
            ? apiProduct
            : selectedProduct &&
                String(getProductId(selectedProduct)) === String(productId)
              ? selectedProduct
              : null;

        console.log("Final Product Details:", productDetails);

        if (!productDetails) {
          throw new Error(
            "Product details not available. Please open the product from Dairy Store again."
          );
        }

        if (!isMounted) return;

        setProduct(productDetails);

        // Get variants
        const productVariants = Array.isArray(productDetails.variants)
          ? productDetails.variants
          : productDetails.selectedVariant
            ? [productDetails.selectedVariant]
            : [];

        // Select default available variant
        const defaultVariant =
          productVariants.find(
            (variant) =>
              variant.inStock === true &&
              variant.isComingSoon !== true
          ) ||
          productVariants[0] ||
          null;

        setSelectedPack(
          defaultVariant
            ? String(getVariantId(defaultVariant))
            : ""
        );
      } catch (err) {
        console.error("Product Details Error:", err);

        if (isMounted) {
          setProduct(null);
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProductDetails();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  // Product variants
  const variants = useMemo(() => {
    if (!Array.isArray(product?.variants)) {
      if (product?.selectedVariant) {
        return [product.selectedVariant];
      }

      return [];
    }

    return product.variants;
  }, [product]);

  // Currently selected variant
  const selectedVariant = useMemo(() => {
    return variants.find(
      (variant) =>
        String(getVariantId(variant)) === String(selectedPack)
    );
  }, [variants, selectedPack]);

  // Product image
  const productImage =
    product?.imageUrl ||
    product?.image ||
    product?.thumbnail ||
    product?.images?.[0]?.url ||
    "";

  // Product information
  const productTitle =
    product?.name ||
    product?.title ||
    "Product";

  const productDescription =
    product?.description ||
    product?.subtitle ||
    product?.desc ||
    "";

  // Selected price
  const selectedPrice =
    selectedVariant?.price ??
    selectedVariant?.sellingPrice ??
    selectedVariant?.discountedPrice ??
    product?.startingPrice ??
    product?.price;

  // Variant availability
  const isSelectedVariantAvailable =
    selectedVariant?.inStock === true &&
    selectedVariant?.isComingSoon !== true;

  // Delivery details
  const deliveryDetails = [
    {
      label: "Delivery days",
      value: product?.deliveryDetails?.deliveryDays,
    },
    {
      label: "Order cutoff",
      value:
        product?.deliveryDetails?.orderCutoff ||
        product?.deliveryDetails?.cutoffDescription ||
        product?.deliveryDetails?.cutoffTime,
    },
    {
      label: "Offer",
      value:
        product?.deliveryDetails?.offer ||
        product?.deliveryDetails?.planOfferBadge,
    },
    {
      label: "Advance booking",
      value: product?.deliveryDetails?.advanceBookingNotice,
    },
  ].filter((item) => item.value);

  // Buy Once
  const handleBuyOnce = async () => {
  if (!selectedVariant) {
    alert("Please select a product variant.");
    return;
  }

  if (!isSelectedVariantAvailable) {
    alert("This product variant is currently unavailable.");
    return;
  }

  const variantId = getVariantId(selectedVariant);

  if (!variantId) {
    alert("Product variant ID not found.");
    return;
  }

  try {
    setAddingToCart(true);

    await addToCart(variantId, 1);

    // Cart page par redirect
    navigate("/Basket");
  } catch (error) {
    console.error("Buy Once Error:", error);
    alert(error.message || "Unable to add product to cart.");
  } finally {
    setAddingToCart(false);
  }
};

  // Subscribe
  const handleSubscribe = () => {
    const variantId = getVariantId(selectedVariant);

    if (!variantId) {
      setActionError("Please select a pack size.");
      return;
    }

    if (!isSelectedVariantAvailable) {
      setActionError("This pack is currently unavailable.");
      return;
    }

    if (product?.isSubscriptionEligible === false) {
      setActionError(
        "Subscription is not available for this product."
      );
      return;
    }

    setActionError("");

    navigate("/plans", {
      state: {
        product,
        productId: getProductId(product),
        variant: selectedVariant,
      },
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcfaf4] flex items-center justify-center">
        <p className="text-[#1b462e] font-semibold">
          Loading product details...
        </p>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#fcfaf4] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-red-600 font-medium">
          {error || "Product not found."}
        </p>

        <button
          onClick={() => navigate("/shop")}
          className="bg-[#1b462e] text-white px-5 py-2 rounded-xl"
        >
          Back to Dairy Store
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">

      <div className="max-w-6xl mx-auto w-full sm:px-4 px-2 py-4 flex-grow">

        {/* Product heading */}
        <div className="mb-10 text-left">
          <h1 className="!text-3xl font-extrabold !text-[#1b462e] !mb-2">
            {productTitle}
          </h1>

          {product.subtitle && (
            <p className="text-sm text-gray-500">
              {product.subtitle}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Product image */}
          <div className="relative bg-[#e6ece7] rounded-3xl p-8 flex items-center justify-center min-h-[400px]">

            <div className="absolute top-6 left-6 border border-[#1e3a34] text-[#1e3a34] text-xs font-bold px-3 py-1 rounded-md uppercase">
              {selectedVariant?.stockStatus ||
                product.stockStatus ||
                "AVAILABLE"}
            </div>

            <div className="bg-[#f2ebd9] w-full max-w-sm aspect-square rounded-3xl flex items-center justify-center p-8">

              {productImage ? (
                <img
                  src={productImage}
                  alt={productTitle}
                  className="w-full h-auto max-h-full object-contain drop-shadow-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <p className="text-sm text-gray-500">
                  Product image not available
                </p>
              )}

            </div>
          </div>

          {/* Product details */}
          <div className="flex flex-col text-left">

            <h2 className="!text-xl font-bold !text-[#1b462e] mb-3">
              {productTitle}
            </h2>

            {productDescription && (
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                {productDescription}
              </p>
            )}

            {/* Selected price */}
            {selectedPrice !== undefined &&
              selectedPrice !== null && (
                <p className="text-2xl font-extrabold text-[#1b462e] mb-4">
                  ₹{selectedPrice}
                </p>
              )}

            {/* Pack sizes */}
            <div className="mb-8 mt-4">

              <h3 className="text-sm font-semibold text-gray-800 mb-3">
                Pack size
              </h3>

              {variants.length > 0 ? (
                <div className="flex flex-wrap gap-3">

                  {variants.map((variant) => {
                    const variantId = getVariantId(variant);

                    const variantPrice =
                      variant.price ??
                      variant.sellingPrice ??
                      variant.discountedPrice;

                    const label =
                      variant.packSizeLabel ||
                      variant.variantName ||
                      variant.name ||
                      "Standard";

                    const available =
                      variant.inStock === true &&
                      variant.isComingSoon !== true;

                    return (
                      <button
                        key={variantId}
                        type="button"
                        disabled={!available}
                        onClick={() => {
                          setSelectedPack(String(variantId));
                          setActionError("");
                        }}
                        className={`px-5 py-2.5 rounded-full text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed ${
                          String(selectedPack) === String(variantId)
                            ? "bg-[#1e3a34] text-white"
                            : "bg-transparent text-gray-700 border border-gray-300"
                        }`}
                      >
                        {label}

                        {variantPrice !== undefined &&
                          variantPrice !== null &&
                          ` · ₹${variantPrice}`}

                        {!available && " (Unavailable)"}
                      </button>
                    );
                  })}

                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No pack sizes available.
                </p>
              )}

            </div>

            {/* Delivery details */}
            {deliveryDetails.length > 0 && (
              <div className="border border-gray-200 rounded-2xl p-6 mb-8 bg-white">

                <h3 className="text-lg font-semibold text-gray-800 mb-5">
                  Delivery details
                </h3>

                <div className="space-y-4">

                  {deliveryDetails.map((detail) => (
                    <div
                      key={detail.label}
                      className="flex justify-between items-center gap-4 text-sm"
                    >
                      <span className="text-gray-500">
                        {detail.label}
                      </span>

                      <span className="text-gray-800 font-medium text-right">
                        {detail.value}
                      </span>
                    </div>
                  ))}

                </div>
              </div>
            )}

            {/* Action error */}
            {actionError && (
              <p className="text-red-600 text-sm mb-4">
                {actionError}
              </p>
            )}

            {/* Action buttons */}
            <div className="flex space-x-4">

              <button
                type="button"
                onClick={handleBuyOnce}
                disabled={
                  addingToCart ||
                  !selectedVariant ||
                  !isSelectedVariantAvailable
                }
                className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-semibold py-3 rounded-xl disabled:opacity-50"
              >
                {addingToCart ? "Adding..." : "Buy once"}
              </button>

              <button
                type="button"
                onClick={handleSubscribe}
                disabled={
                  product.isSubscriptionEligible === false ||
                  !selectedVariant ||
                  !isSelectedVariantAvailable
                }
                className="flex-1 bg-[#2e6b52] hover:bg-[#245542] text-white font-semibold py-3 rounded-xl disabled:opacity-50"
              >
                Subscribe
              </button>

            </div>

          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6 bg-[#fcfaf4]">

        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">

          <div className="mb-4 md:mb-0">
            <span className="font-semibold text-gray-700">
              {footerData.brand}
            </span>

            {" - "}

            {footerData.tagline}
          </div>

          <div className="flex space-x-4">

            {footerData.links.map((link, index) => (
              <React.Fragment key={index}>

                <a
                  href="#"
                  className="hover:text-gray-800"
                >
                  {link}
                </a>

                {index !== footerData.links.length - 1 && (
                  <span>•</span>
                )}

              </React.Fragment>
            ))}

          </div>

        </div>
      </footer>

    </div>
  );
};

export default ProductDetail;
