
import React, { useEffect, useState } from "react";
import { ShoppingBag, Milk } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getDairyStore } from "../../services/productService";
import { addToCart, getCart } from "../../services/cart";

// Product type for existing illustrated images
const getProductType = (category = "", name = "") => {
  const value = `${category} ${name}`.toLowerCase();

  if (value.includes("ghee")) return "ghee";
  if (value.includes("paneer")) return "paneer";
  if (
    value.includes("curd") ||
    value.includes("doi") ||
    value.includes("yogurt")
  ) return "curd";
  if (
    value.includes("sweet") ||
    value.includes("jamun") ||
    value.includes("mishti")
  ) return "sweets";

  return "default";
};

// Product Image
const ProductImage = ({ type, imageUrl }) => {
  const base =
    "w-full h-[175px] rounded-xl bg-[#f7f5eb] flex items-center justify-center";

  if (imageUrl) {
    return (
      <div className={base}>
        <img
          src={imageUrl}
          alt="Product"
          className="w-full h-full object-cover rounded-xl"
        />
      </div>
    );
  }

  if (type === "ghee") {
    return (
      <div className={base}>
        <div className="relative w-16 h-[90px] bg-gradient-to-r from-[#d9a83e] via-[#f5d78d] to-[#c99532] rounded-xl border border-[#d5ad5e] shadow-sm flex items-center justify-center">
          <div className="absolute -top-2 w-12 h-4 bg-[#496b3c] rounded-md" />
          <div className="bg-white/90 w-full py-2 text-center">
            <span className="text-[11px] font-extrabold text-[#1b462e]">
              A2
            </span>
            <p className="text-[8px] font-semibold text-gray-600">
              PURE GHEE
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (type === "paneer") {
    return (
      <div className={base}>
        <div className="relative bg-[#fffdf1] border border-[#e8d9b9] shadow-md rounded-xl p-4 rotate-[-5deg]">
          <div className="grid grid-cols-3 gap-1">
            {Array.from({ length: 9 }).map((_, i) => (
              <div
                key={i}
                className="w-3 h-3 bg-[#f0e5c9] rounded-sm"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "curd") {
    return (
      <div className={base}>
        <div className="w-20 h-[85px] bg-white rounded-b-2xl rounded-t-lg border border-[#e5e0d5] shadow-md overflow-hidden">
          <div className="bg-[#1b462e] text-white text-center text-[9px] font-bold py-2">
            FRESH DAIRY
          </div>
          <div className="flex items-center justify-center h-12">
            <Milk size={28} className="text-[#d6bd85]" />
          </div>
        </div>
      </div>
    );
  }

  if (type === "sweets") {
    return (
      <div className={base}>
        <div className="flex items-center justify-center gap-2 flex-wrap w-24">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#c98648] to-[#754024] shadow-md border-2 border-[#e8b77d]"
            />
          ))}
        </div>
      </div>
    );
  }

  return <div className={base} />;
};

// Product Card
const ProductCard = ({ product, onAdd, onSelect, adding }) => {
  const outOfStock = !product.inStock;
  const noVariant = !product.selectedVariant;

  return (
    <div
      onClick={() => onSelect(product)}
      className="group bg-white rounded-2xl border border-[#eeeae0] p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-[#c8d9cc] flex flex-col cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-xl">
        <ProductImage
          type={product.type}
          imageUrl={product.imageUrl}
        />

        <span className="absolute top-3 left-3 bg-white/90 text-[#1b462e] text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
          {product.category}
        </span>

        {outOfStock && (
          <span className="absolute bottom-3 left-3 bg-red-100 text-red-700 text-[10px] font-bold px-3 py-1 rounded-full">
            {product.stockStatus === "COMING_SOON"
              ? "Coming Soon"
              : "Out of Stock"}
          </span>
        )}
      </div>

      <div className="pt-4 flex-1">
        <h3 className="text-[16px] font-bold text-[#24392c] leading-snug">
          {product.name}
        </h3>

        <p className="text-[12px] text-gray-400 font-medium mt-1">
          {product.weight}
        </p>

        <p className="text-[13px] text-gray-500 mt-2 leading-relaxed min-h-[38px]">
          {product.desc}
        </p>
      </div>

      <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-4">
        <div>
          <p className="text-[10px] text-gray-400 font-medium mb-0.5">
            Price
          </p>

          <span className="text-xl font-extrabold text-[#1b462e]">
            ₹{product.price}
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onAdd(product);
          }}
          disabled={outOfStock || noVariant || adding}
          className="px-4 py-2.5 rounded-xl bg-[#FFF3C4] text-[#5C4033] flex items-center justify-center gap-2 hover:bg-[#E6C229] transition-all shadow-sm text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingBag size={17} />
          {adding ? "Adding..." : "Add to Cart"}
        </button>
      </div>
    </div>
  );
};

// Main Dairy Store
export default function DairyStore() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] = useState("all");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingProduct, setAddingProduct] = useState(null);
  const [error, setError] = useState("");

  // Fetch products from backend
  const fetchProducts = async (categorySlug = "all") => {
    try {
      setLoading(true);
      setError("");

      const response = await getDairyStore(categorySlug);

      const result = response.data;

      setCategories(result.categories || []);

      const formattedProducts = (result.products || []).map((item) => {
        const variants = item.variants || [];

        // Prefer an in-stock variant
        const selectedVariant =
          variants.find((variant) => variant.inStock) ||
          variants[0] ||
          null;

        return {
          ...item,
          category: item.categoryName,
          weight: selectedVariant?.packSizeLabel ||
            item.packSizeLabel ||
            "Standard",
          price: selectedVariant?.price ?? item.startingPrice ?? 0,
          desc: item.subtitle || "Fresh from our farm",
          type: getProductType(item.categoryName, item.name),
          selectedVariant,
        };
      });

      setProducts(formattedProducts);
    } catch (err) {
      console.error("Dairy Store API Error:", err);
      setError(err.message || "Unable to load products.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(activeCategory);
  }, [activeCategory]);

  // Navigate to Product Detail
 const handleProductClick = (product) => {
  console.log("CLICKED PRODUCT:", JSON.stringify(product, null, 2));
  console.log("PRODUCT ID:", product.id);
  console.log("PRODUCT VARIANTS:", product.variants);

  navigate("/product", {
    state: { product },
  });
};
  // Add product to backend cart
  const handleAdd = async (product) => {
    const variant = product.selectedVariant;

    if (!variant?.id) {
      alert("Product variant is not available.");
      return;
    }

    try {
      setAddingProduct(product.id);

      // Send actual variant UUID to backend
      await addToCart(variant.id, 1);

      // Fetch updated backend cart
      const cartResponse = await getCart();
      const cartData = cartResponse.data;

      const cartItems = (cartData.items || []).map((item) => ({
        id: item.id,
        variantId: item.variantId,
        productId: item.productId,
        name: item.productName,
        weight: item.packSizeLabel || item.variantName,
        price: Number(item.unitPrice),
        quantity: item.quantity,
        imageUrl: item.imageUrl,
        lineTotal: item.lineTotal,
      }));

      navigate("/basket", {
        state: {
          cartItems,
          cart: cartData,
        },
      });
    } catch (err) {
      console.error("Add to Cart Error:", err);
      alert(err.message || "Unable to add product to cart.");
    } finally {
      setAddingProduct(null);
    }
  };

  // Backend category list
  const displayCategories = categories.map((category) => ({
    label: category.name,
    value: category.slug,
  }));

  return (
    <div className="min-h-screen bg-[#fcfaf5] font-sans pb-12">
      <div className="max-w-6xl mx-auto w-full px-2 sm:px-4">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <h1
              style={{
                color: "#1b462e",
                marginBottom: "2px",
                lineHeight: "1.1",
              }}
              className="!text-2xl mb-1 sm:text-[28px] font-extrabold text-left tracking-tight"
            >
              Dairy Store
            </h1>

            <p className="text-[13px] sm:text-sm text-gray-500 mt-1">
              Browse your daily favourites, fresh from our farm.
            </p>
          </div>
        </div>

        {/* Category Filters */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2
              style={{
                color: "#1b462e",
                fontSize: "22px",
                fontWeight: 600,
                opacity: 1,
                visibility: "visible",
                display: "block",
              }}
            >
              Explore Categories
            </h2>

            <span className="text-xs text-gray-400">
              {products.length} Products
            </span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {displayCategories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setActiveCategory(cat.value)}
                className={`flex items-center justify-center px-4 h-10 rounded-full transition-all whitespace-nowrap text-sm font-semibold ${
                  activeCategory === cat.value
                    ? "bg-[#1b462e] text-white shadow-sm"
                    : "bg-white text-[#1b462e] border border-[#dce5dc] hover:bg-[#edf3ed]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16 text-[#1b462e] font-semibold">
            Loading products...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="text-center py-16 text-red-600">
            <p>{error}</p>
            <button
              onClick={() => fetchProducts(activeCategory)}
              className="mt-4 px-5 py-2 rounded-xl bg-[#1b462e] text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Products */}
        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAdd}
                onSelect={handleProductClick}
                adding={addingProduct === product.id}
              />
            ))}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            No products found in this category.
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-16 pt-5 border-t border-[#e9e7df] flex flex-col sm:flex-row justify-between gap-3 text-xs text-gray-400">
        <p>
          <span className="font-bold text-[#1b462e]">
            Aarogita
          </span>
          {" "}· Freshness, delivered daily.
        </p>

        <div className="flex gap-5">
          <a href="#" className="hover:text-[#1b462e] transition-colors">
            Help & Support
          </a>

          <a href="#" className="hover:text-[#1b462e] transition-colors">
            Your Privacy
          </a>
        </div>
      </div>
    </div>
  );
}
