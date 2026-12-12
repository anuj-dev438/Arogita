
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getDairyStore } from "../../services/productService";
import { addToCart } from "../../services/cart";
import { authAPI } from "../../services/api";

import "./ShopDairy.css";

const ShopDairy = ({ searchQuery = "", onAddToCart }) => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingProductId, setAddingProductId] = useState(null);
  const [cartMessages, setCartMessages] = useState({});

  // =====================================
  // FETCH PUBLIC DAIRY PRODUCTS
  // =====================================
  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDairyStore(
          "all",
          searchQuery
        );

        if (!isMounted) return;

        const productList =
          response?.data?.products ||
          response?.products ||
          response?.data ||
          [];

        setProducts(
          Array.isArray(productList) ? productList : []
        );

      } catch (err) {
        console.error("Products API Error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load products."
          );
        }

      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, [searchQuery]);

  // =====================================
  // ADD PRODUCT TO CART
  // =====================================
  const handleAdd = async (product) => {
    const productId = product.id;

    try {
      setCartMessages((prev) => ({
        ...prev,
        [productId]: "",
      }));

      setAddingProductId(productId);

      // STEP 1: CHECK PRODUCT STOCK
      if (product.inStock === false) {
        setCartMessages((prev) => ({
          ...prev,
          [productId]: "Product is out of stock.",
        }));

        return;
      }

      // STEP 2: FIND AVAILABLE VARIANT
      const variants = product.variants || [];

      const variant = variants.find(
        (item) =>
          item.inStock !== false &&
          item.isActive !== false &&
          item.id
      );

      if (!variant) {
        setCartMessages((prev) => ({
          ...prev,
          [productId]: "No available product variant found.",
        }));

        return;
      }

      // STEP 3: CHECK CUSTOMER LOGIN
      await authAPI.getMe();

      // STEP 4: ADD PRODUCT TO BACKEND CART
      const response = await addToCart(variant.id, 1);

      console.log("Cart API Success:", response);

      // STEP 5: UPDATE PARENT UI ONLY
      if (typeof onAddToCart === "function") {
        onAddToCart(product, response);
      }

      // STEP 6: SUCCESS MESSAGE
      setCartMessages((prev) => ({
        ...prev,
        [productId]: "Added to cart successfully!",
      }));

    } catch (err) {
      console.error("Add to Cart Error:", err);

      const message = err.message || "";

      // STEP 7: CHECK AUTHENTICATION ERROR
      const isAuthenticationError =
        /401|unauthorized|unauthenticated|authentication|login required|no authorization token/i.test(
          message
        );

      if (isAuthenticationError) {
        // Save product variant for after login
        navigate("/Login2", {
          state: {
            from: "cart",
            productId: product.id,
            variantId: product.variants?.find(
              (item) =>
                item.inStock !== false &&
                item.isActive !== false &&
                item.id
            )?.id,
          },
        });

        return;
      }

      // STEP 8: SHOW OTHER ERRORS
      setCartMessages((prev) => ({
        ...prev,
        [productId]:
          message || "Unable to add product to cart.",
      }));

    } finally {
      setAddingProductId(null);
    }
  };

  // =====================================
  // UI
  // =====================================
  return (
    <section className="shop-dairy-section" id="shop">

      {/* SECTION HEADER */}
      <div className="section-header">
        <h2>Shop dairy</h2>

        <p>
          Milk in 500 ml and 1 litre pouches,
          plus everyday dairy favourites.
        </p>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="products-loading">
          <p>Loading dairy products...</p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="products-error">
          <p>{error}</p>

          <button
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      {/* EMPTY PRODUCTS */}
      {!loading && !error && products.length === 0 && (
        <div className="products-empty">
          <p>No dairy products found.</p>
        </div>
      )}

      {/* PRODUCT GRID */}
      {!loading && !error && products.length > 0 && (
        <div className="products-grid">

          {products.map((product) => (
            <div
              className="product-card"
              key={product.id}
            >

              {/* PRODUCT IMAGE */}
              <div className="product-img-box">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>

              {/* PRODUCT INFORMATION */}
              <div className="product-info">

                <h3>{product.name}</h3>

                <p className="p-sub">
                  {product.subtitle ||
                    product.packSizeLabel}
                </p>

                <p className="p-desc">
                  {product.description || ""}
                </p>

                {product.startingPrice != null && (
                  <p className="p-price">
                    ₹{product.startingPrice}
                  </p>
                )}

                {product.inStock === false && (
                  <p className="out-of-stock">
                    Out of stock
                  </p>
                )}

              </div>

              {/* PRODUCT FOOTER */}
              <div className="product-footer">

                <span className="view-details-link">
                  View details
                </span>

                <button
                  className="add-to-cart-btn"
                  onClick={() => handleAdd(product)}
                  disabled={
                    product.inStock === false ||
                    addingProductId === product.id
                  }
                >
                  {addingProductId === product.id
                    ? "Adding..."
                    : "Add to cart"}
                </button>

              </div>

              {/* CART MESSAGE */}
              {cartMessages[product.id] && (
                <p
                  className="cart-message"
                  role="status"
                >
                  {cartMessages[product.id]}
                </p>
              )}

            </div>
          ))}

        </div>
      )}

    </section>
  );
};

export default ShopDairy;
