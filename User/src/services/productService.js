
import apiRequest from "./api";

// Get Dairy Store products and categories
export const getDairyStore = (category = "all", search = "") => {
  const params = new URLSearchParams();

  params.append("category", category);

  if (search.trim()) {
    params.append("search", search.trim());
  }

  return apiRequest(`/products/store?${params.toString()}`);
};

// Get complete product details
export const getProductDetails = (productId) => {
  return apiRequest(`/products/${productId}`);
};

// Get related products
export const getRelatedProducts = (productId) => {
  return apiRequest(`/products/${productId}/related`);
};

// Search products
export const searchProducts = (search, limit = 10) => {
  const params = new URLSearchParams({
    q: search,
    limit: String(limit),
  });

  return apiRequest(`/products/search?${params.toString()}`);
};

// Get featured products
export const getFeaturedProducts = (limit = 10, categoryId = "") => {
  const params = new URLSearchParams({
    limit: String(limit),
  });

  if (categoryId) {
    params.append("categoryId", categoryId);
  }

  return apiRequest(`/products/featured?${params.toString()}`);
};
