
import api from "./api";

// ========================================
// PRODUCT MANAGEMENT
// ========================================

// Create product with multiple variants
export const createProduct = async (data) => {
  const response = await api.post("/products", data);
  return response.data;
};

// Get all products with pagination and filters
export const getProducts = async (params = {}) => {
  const response = await api.get("/products", { params });
  return response.data;
};

// Get single product details
export const getProductDetails = async (productId) => {
  const response = await api.get(`/products/${productId}`);
  return response.data;
};

// Update product information
export const updateProduct = async (productId, data) => {
  const response = await api.patch(`/products/${productId}`, data);
  return response.data;
};

// Update product status
// Update product status using PATCH /products/:id
export const updateProductStatus = async (productId, status) => {
  const response = await api.patch(`/products/${productId}`, {
    status,
  });

  return response.data;
};

export const deleteProduct = async (productId) => {
  const response = await api.delete(`/products/${productId}`);
  return response.data;
};

// ========================================
// PRODUCT VARIANTS
// ========================================

// Add new variant to a product
export const addProductVariant = async (productId, data) => {
  const response = await api.post(
    `/products/${productId}/variants`,
    data
  );
  return response.data;
};

// Update existing variant
export const updateProductVariant = async (variantId, data) => {
  const response = await api.patch(
    `/products/variants/${variantId}`,
    data
  );
  return response.data;
};

// ========================================
// INVENTORY MANAGEMENT
// ========================================

// Adjust inventory stock
export const adjustInventory = async (data) => {
  const response = await api.post("/inventory/adjust", data);
  return response.data;
};

// Get variant inventory
export const getVariantInventory = async (variantId) => {
  const response = await api.get(`/inventory/${variantId}`);
  return response.data;
};

// Get inventory movement history
export const getInventoryHistory = async (variantId, params = {}) => {
  const response = await api.get(
    `/inventory/${variantId}/history`,
    { params }
  );
  return response.data;
};

// ========================================
// CUSTOMER STORE APIs
// ========================================

// Get featured products
export const getFeaturedProducts = async (params = {}) => {
  const response = await api.get("/products/featured", { params });
  return response.data;
};

// Get related products
export const getRelatedProducts = async (productId) => {
  const response = await api.get(
    `/products/${productId}/related`
  );
  return response.data;
};

// Get products by category
export const getProductsByCategory = async (slug, params = {}) => {
  const response = await api.get(
    `/products/category/${slug}`,
    { params }
  );
  return response.data;
};

// Get Dairy Store products
export const getDairyStore = async (params = {}) => {
  const response = await api.get("/products/store", { params });
  return response.data;
};

// Search products
export const searchProducts = async (params = {}) => {
  const response = await api.get("/products/search", { params });
  return response.data;
};

// Check stock availability for delivery date
export const checkDateAvailability = async (data) => {
  const response = await api.post(
    "/inventory/check-availability",
    data
  );
  return response.data;
};

//create product 

