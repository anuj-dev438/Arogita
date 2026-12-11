
import React, { useState, useMemo, useEffect } from 'react';
import { Search, ListFilter, ChevronDown, Plus } from 'lucide-react';

import { productFilterTabs } from '../../Data/productsData';
import { getProducts } from '../../services/productService';
import { useNavigate } from 'react-router-dom';

const LOW_STOCK_THRESHOLD = 5;

const ProductsStock = ({ onAddProduct, onEditProduct }) => {
  const navigate =useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [selectedSkus, setSelectedSkus] = useState([]);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // =====================================
  // FETCH PRODUCTS FROM BACKEND
  // =====================================

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await getProducts({
          page: 1,
          limit: 100,
        });

        // Supports common ResponseUtil response formats
        const payload = response?.data ?? response;

        const productList =
          payload?.products ??
          payload?.items ??
          payload?.data?.products ??
          payload?.data?.items ??
          (Array.isArray(payload?.data) ? payload.data : null) ??
          (Array.isArray(payload) ? payload : []);

        setProducts(productList);
      } catch (err) {
        console.error('Products fetch error:', err);

        setError(
          err.response?.data?.message ||
          err.message ||
          'Failed to load products.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // =====================================
  // CONVERT BACKEND DATA INTO TABLE ROWS
  // =====================================

  const catalogue = useMemo(() => {
    return products.flatMap((product) => {
      const variants = Array.isArray(product.variants)
        ? product.variants
        : [];

      return variants.map((variant) => {
        const inventory = Array.isArray(variant.inventory)
          ? variant.inventory[0]
          : variant.inventory;

        const availableQuantity = Number(
          inventory?.availableQuantity ?? 0
        );

        const reservedQuantity = Number(
          inventory?.reservedQuantity ?? 0
        );

        const available = Math.max(
          0,
          availableQuantity - reservedQuantity
        );

        let status = 'Active';

        if (
          product.status !== 'ACTIVE' ||
          variant.isActive === false
        ) {
          status = 'Inactive';
        } else if (available <= 0) {
          status = 'Out of stock';
        } else if (available <= LOW_STOCK_THRESHOLD) {
          status = 'Low stock';
        }

        const packSize =
          variant.packSizeLabel ||
          `${variant.quantityValue ?? ''} ${variant.unit ?? ''}`.trim();

        return {
          id: variant.id,
          productId: product.id,
          name: product.name,
          sku: variant.sku,
          packSize,
          available,
          price: Number(variant.price ?? 0),
          status,
        };
      });
    });
  }, [products]);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredProducts = useMemo(() => {
    return catalogue.filter((product) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        product.name?.toLowerCase().includes(query) ||
        product.sku?.toLowerCase().includes(query) ||
        product.packSize?.toLowerCase().includes(query);

      if (!matchesSearch) return false;

      if (activeTab === 'low_stock') {
        return (
          product.status === 'Low stock' ||
          product.status === 'Out of stock'
        );
      }

      if (activeTab === 'inactive') {
        return product.status === 'Inactive';
      }

      return true;
    });
  }, [catalogue, searchQuery, activeTab]);

  // =====================================
  // DYNAMIC PRODUCT STATISTICS
  // =====================================

  const productStats = useMemo(() => {
    const totalProducts = new Set(
      products.map((product) => product.id)
    ).size;

    const lowStockCount = catalogue.filter(
      (product) =>
        product.status === 'Low stock' ||
        product.status === 'Out of stock'
    ).length;

    const inactiveCount = catalogue.filter(
      (product) => product.status === 'Inactive'
    ).length;

    return [
      {
        id: 1,
        label: 'Total products',
        count: totalProducts,
      },
      {
        id: 2,
        label: 'Low / out of stock variants',
        count: lowStockCount,
      },
      {
        id: 3,
        label: 'Inactive variants',
        count: inactiveCount,
      },
    ];
  }, [products, catalogue]);

  // =====================================
  // STATUS BADGE
  // =====================================

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-[#E5F2E8] text-[#1D4E35]';

      case 'Low stock':
        return 'bg-[#FBF0D9] text-[#A86A14]';

      case 'Out of stock':
        return 'bg-[#FBEAEA] text-[#B83232]';

      case 'Inactive':
        return 'bg-[#F3F2EC] text-[#4E594C]';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // =====================================
  // SELECT ALL
  // =====================================

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedSkus(
        filteredProducts.map((product) => product.sku)
      );
    } else {
      setSelectedSkus([]);
    }
  };

  // =====================================
  // SELECT SINGLE ROW
  // =====================================

  const handleSelectRow = (sku) => {
    setSelectedSkus((prev) =>
      prev.includes(sku)
        ? prev.filter((item) => item !== sku)
        : [...prev, sku]
    );
  };

  // =====================================
  // LOADING STATE
  // =====================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex items-center justify-center">
        <p className="text-sm text-[#1B4332]">
          Loading products...
        </p>
      </div>
    );
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#FCFBF7] flex flex-col items-center justify-center gap-3">
        <p className="text-sm text-red-600">{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="bg-[#1B4332] text-white px-4 py-2 rounded-lg text-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7 text-left">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight text-left !mb-1 !text-[#1A4331]">
              Products & stock
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Manage the dairy catalogue, prices and stock availability.
            </p>
          </div>

          <button
            type="button"
            onClick={()=>navigate('/AddProduct')}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add product</span>
          </button>
        </div>

        {/* STAT CARDS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {productStats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="text-3xl font-semibold text-[#1A4331] mb-1">
                {stat.count}
              </div>

              <div className="text-xs font-medium text-[#5C635A]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* SEARCH */}

        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C9288] absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              placeholder="Search product or SKU"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm text-[#1A4331] placeholder-[#8C9288] focus:outline-none focus:border-[#1B4332] transition-colors"
            />
          </div>

          <button
            type="button"
            title="Filter"
            className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] p-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>

        {/* FILTER TABS */}

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {productFilterTabs.map((tab) => {
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-white border border-[#E2E0D8] text-[#1A4331] hover:bg-[#F5F4EE]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <h2 className="text-lg font-medium text-left !text-[#1A4331]">
              Dairy catalogue
            </h2>
          </div>

          <button
            type="button"
            className="self-start sm:self-end inline-flex items-center gap-2 bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5 text-[#5C635A]" />

            <span>
              Bulk actions
              {selectedSkus.length > 0
                ? ` (${selectedSkus.length})`
                : ''}
            </span>
          </button>
        </div>

        {/* PRODUCT TABLE */}

        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">

              <thead>
                <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">

                  <th className="py-3.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={
                        filteredProducts.length > 0 &&
                        filteredProducts.every((product) =>
                          selectedSkus.includes(product.sku)
                        )
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-[#D4D2C8] accent-[#1B4332] cursor-pointer"
                    />
                  </th>

                  <th className="py-3.5 px-4">Product / SKU</th>
                  <th className="py-3.5 px-4">Pack size</th>
                  <th className="py-3.5 px-4">Available</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 pr-5 pl-4 text-right"></th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">

                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-[#FAF9F5] transition-colors"
                  >

                    <td className="py-4 pl-4 pr-2">
                      <input
                        type="checkbox"
                        checked={selectedSkus.includes(product.sku)}
                        onChange={() => handleSelectRow(product.sku)}
                        className="w-4 h-4 rounded border-[#D4D2C8] accent-[#1B4332] cursor-pointer"
                      />
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-semibold text-[#1A4331] text-xs">
                        {product.name}
                      </div>

                      <div className="text-xs text-[#6B7267] mt-0.5">
                        {product.sku}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-xs text-[#2D332C]">
                      {product.packSize}
                    </td>

                    <td className="py-4 px-4 text-xs text-[#2D332C]">
                      {product.available}
                    </td>

                    <td className="py-4 px-4 text-xs font-medium text-[#2D332C]">
                      ₹{product.price.toFixed(2)}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(product.status)}`}
                      >
                        {product.status}
                      </span>
                    </td>

                    <td className="py-4 pr-5 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => onEditProduct?.(product.sku)}
                        className="text-xs font-semibold text-[#1A4331] hover:underline cursor-pointer"
                      >
                        Edit product
                      </button>
                    </td>

                  </tr>
                ))}

                {filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="py-8 text-center text-xs text-[#6B7267]"
                    >
                      No matching products found.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER */}

          <div className="px-4 py-3 border-t border-[#EFECE4] bg-white text-xs text-[#6B7267]">
            Showing {filteredProducts.length} records
          </div>
        </div>

      </div>
    </div>
  );
};

export default ProductsStock;
