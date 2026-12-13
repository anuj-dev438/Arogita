
import React, { useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Package,
  Milk,
  Image,
  Save,
  Loader2,
} from 'lucide-react';

import { createProduct } from '../../services/productService';
import { useNavigate } from 'react-router-dom';

const initialVariant = () => ({
  sku: '',
  variantName: '',
  quantityValue: '',
  unit: 'ML',
  price: '',
  compareAtPrice: '',
  taxRate: '0',
  packSizeLabel: '',
  isComingSoon: false,
});

const AddProduct = ({ onBack, onProductCreated }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const handleBack = () => (onBack ? onBack() : navigate('/products'));
  const [product, setProduct] = useState({
    categoryId: '',
    name: '',
    slug: '',
    subtitle: '',
    badge: '',
    description: '',
    imageUrl: '',
    deliveryDays: 'Daily delivery',
    cutoffTime: '10:00 PM',
    cutoffDescription: '',
    planOfferBadge: '',
    ingredients: '',
    storageInstructions: '',
    isSubscriptionEligible: true,
    isOneTimeEligible: true,
    isFeatured: false,
    relatedProductIds: [],
  });

  const [variants, setVariants] = useState([
    initialVariant(),
  ]);

  // Update product fields
  const handleProductChange = (e) => {
    const { name, value, type, checked } = e.target;

    setProduct((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Update variant fields
  const handleVariantChange = (index, e) => {
    const { name, value, type, checked } = e.target;

    setVariants((prev) =>
      prev.map((variant, i) =>
        i === index
          ? {
              ...variant,
              [name]: type === 'checkbox' ? checked : value,
            }
          : variant
      )
    );
  };

  // Add new variant
  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      initialVariant(),
    ]);
  };

  // Remove variant
  const removeVariant = (index) => {
    if (variants.length === 1) {
      setError('At least one product variant is required.');
      return;
    }

    setVariants((prev) =>
      prev.filter((_, i) => i !== index)
    );

    setError('');
  };

  // Generate slug from product name
  const generateSlug = (value) => {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  };

  // Submit product
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!product.categoryId || !product.name.trim()) {
      setError('Category and product name are required.');
      return;
    }

    if (variants.length === 0) {
      setError('Add at least one product variant.');
      return;
    }

    const invalidVariant = variants.find(
      (variant) =>
        !variant.sku.trim() ||
        !variant.variantName.trim() ||
        !variant.quantityValue ||
        Number(variant.quantityValue) <= 0 ||
        !variant.price ||
        Number(variant.price) <= 0
    );

    if (invalidVariant) {
      setError(
        'Please complete all required variant fields with valid values.'
      );
      return;
    }

    const cleanOptional = (val) => {
      const trimmed = typeof val === 'string' ? val.trim() : val;
      return trimmed ? trimmed : undefined;
    };

    const payload = {
      product: {
        categoryId: product.categoryId.trim(),
        name: product.name.trim(),
        slug: product.slug.trim() || generateSlug(product.name),
        subtitle: cleanOptional(product.subtitle),
        badge: cleanOptional(product.badge),
        description: cleanOptional(product.description),
        imageUrl: cleanOptional(product.imageUrl),
        deliveryDays: cleanOptional(product.deliveryDays),
        cutoffTime: cleanOptional(product.cutoffTime),
        cutoffDescription: cleanOptional(product.cutoffDescription),
        planOfferBadge: cleanOptional(product.planOfferBadge),
        ingredients: cleanOptional(product.ingredients),
        storageInstructions: cleanOptional(product.storageInstructions),
        isSubscriptionEligible: Boolean(product.isSubscriptionEligible),
        isOneTimeEligible: Boolean(product.isOneTimeEligible),
        isFeatured: Boolean(product.isFeatured),
        relatedProductIds: product.relatedProductIds || [],
      },
      variants: variants.map((variant) => ({
        sku: variant.sku.trim(),
        variantName: variant.variantName.trim(),
        quantityValue: Number(variant.quantityValue),
        unit: variant.unit,
        price: Number(variant.price),
        compareAtPrice: variant.compareAtPrice
          ? Number(variant.compareAtPrice)
          : undefined,
        taxRate: Number(variant.taxRate || 0),
        packSizeLabel:
          variant.packSizeLabel?.trim() ||
          `${variant.quantityValue} ${variant.unit}`,
        isComingSoon: Boolean(variant.isComingSoon),
      })),
    };

    try {
      setLoading(true);

      const response = await createProduct(payload);

      setSuccess('Product created successfully!');

      console.log('Created product:', response);

      if (onProductCreated) {
        onProductCreated(response);
      }

      setTimeout(() => {
        handleBack();
      }, 1000);

    } catch (err) {
      console.error('Create product error:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to create product. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-white border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-sm text-[#1A4331] placeholder-[#999D94] focus:outline-none focus:border-[#1B4332] transition-colors';

  const labelClass =
    'block text-xs font-semibold text-[#465247] mb-1.5';

  const sectionClass =
    'bg-white border border-[#E6E4DC] rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]';

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332] pb-6">

      <div className="max-w-5xl mx-auto">

        {/* HEADER */}

        <div className='text-left'>
 <button
            type="button"
            onClick={handleBack}
            className="p-2 rounded-lg border border-[#E2E0D8] bg-white hover:bg-[#F5F4EE]"
          >
            <ArrowLeft size={19} />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4 text-left">
         

          <div>
             <h1 className="!text-3xl sm:text-3xl font-medium !mb-2 !text-[#1A4331]">
              Add new product
            </h1>
            <p className="text-sm text-[#6B7267] mt-1">
              Add a dairy product to your catalogue.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* PRODUCT INFORMATION */}

          <section className={sectionClass}>
            <div className="flex items-center gap-2 mb-5">
              <Package size={19} />
              <h2 className="text-lg font-semibold text-left !text-[#1A4331]">
                Product information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">

              <div>
                <label className={labelClass}>
                  Product name *
                </label>

                <input
                  name="name"
                  value={product.name}
                  onChange={handleProductChange}
                  placeholder="e.g. Fresh Cow Milk"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Category ID *
                </label>

                <input
                  name="categoryId"
                  value={product.categoryId}
                  onChange={handleProductChange}
                  placeholder="Enter existing category UUID"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Product slug
                </label>

                <input
                  name="slug"
                  value={product.slug}
                  onChange={handleProductChange}
                  placeholder="fresh-cow-milk"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Subtitle
                </label>

                <input
                  name="subtitle"
                  value={product.subtitle}
                  onChange={handleProductChange}
                  placeholder="Pure and fresh dairy milk"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Badge
                </label>

                <input
                  name="badge"
                  value={product.badge}
                  onChange={handleProductChange}
                  placeholder="Best seller / Fresh"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Product image URL
                </label>

                <input
                  name="imageUrl"
                  type="url"
                  value={product.imageUrl}
                  onChange={handleProductChange}
                  placeholder="https://example.com/image.jpg"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Description
                </label>

                <textarea
                  name="description"
                  value={product.description}
                  onChange={handleProductChange}
                  rows="3"
                  placeholder="Describe your dairy product..."
                  className={inputClass}
                />
              </div>

            </div>
          </section>

          {/* VARIANTS */}

          <section className={sectionClass}>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <Milk size={19} />

                <div>
                  <h2 className="text-lg font-semibold text-left !text-[#1A4331]">
                    Product variants
                  </h2>

                  <p className="text-xs text-[#6B7267]">
                    Add different sizes and prices.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={addVariant}
                className="inline-flex items-center gap-1.5 bg-[#E5F2E8] text-[#1B4332] px-3.5 py-2 rounded-lg text-xs font-semibold hover:bg-[#D8EBDD]"
              >
                <Plus size={15} />
                Add variant
              </button>
            </div>

            <div className="space-y-4">

              {variants.map((variant, index) => (
                <div
                  key={index}
                  className="border border-[#E6E4DC] rounded-xl p-4 bg-[#FCFBF7]"
                >

                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-[#1A4331]">
                      Variant {index + 1}
                    </h3>

                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                      title="Remove variant"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">

                    <div>
                      <label className={labelClass}>
                        SKU *
                      </label>

                      <input
                        name="sku"
                        value={variant.sku}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        placeholder="MILK-500ML"
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Variant name *
                      </label>

                      <input
                        name="variantName"
                        value={variant.variantName}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        placeholder="500 ML Pack"
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Quantity *
                      </label>

                      <input
                        name="quantityValue"
                        type="number"
                        min="0.01"
                        step="any"
                        value={variant.quantityValue}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        placeholder="500"
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Unit *
                      </label>

                      <select
                        name="unit"
                        value={variant.unit}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        className={inputClass}
                      >
                        <option value="ML">ML</option>
                        <option value="LITRE">LITRE</option>
                        <option value="GRAM">GRAM</option>
                        <option value="KG">KG</option>
                        <option value="PIECE">PIECE</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Selling price (₹) *
                      </label>

                      <input
                        name="price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={variant.price}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        placeholder="35"
                        className={inputClass}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Compare at price (₹)
                      </label>

                      <input
                        name="compareAtPrice"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={variant.compareAtPrice}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        placeholder="40"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Tax rate (%)
                      </label>

                      <input
                        name="taxRate"
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        value={variant.taxRate}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Pack size label
                      </label>

                      <input
                        name="packSizeLabel"
                        value={variant.packSizeLabel}
                        onChange={(e) =>
                          handleVariantChange(index, e)
                        }
                        placeholder="500 ML"
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-center pt-5">
                      <label className="flex items-center gap-2 text-xs text-[#465247]">
                        <input
                          type="checkbox"
                          name="isComingSoon"
                          checked={variant.isComingSoon}
                          onChange={(e) =>
                            handleVariantChange(index, e)
                          }
                          className="accent-[#1B4332] w-4 h-4"
                        />
                        Coming soon
                      </label>
                    </div>

                  </div>
                </div>
              ))}

            </div>
          </section>

          {/* DELIVERY DETAILS */}

          <section className={sectionClass}>
            <h2 className="text-lg font-semibold text-left !text-[#1A4331] mb-5">
              Delivery information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">

              <div>
                <label className={labelClass}>
                  Delivery days
                </label>

                <input
                  name="deliveryDays"
                  value={product.deliveryDays}
                  onChange={handleProductChange}
                  className={inputClass}
                  placeholder="Daily delivery"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Cutoff time
                </label>

                <input
                  name="cutoffTime"
                  value={product.cutoffTime}
                  onChange={handleProductChange}
                  className={inputClass}
                  placeholder="10:00 PM"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Cutoff description
                </label>

                <input
                  name="cutoffDescription"
                  value={product.cutoffDescription}
                  onChange={handleProductChange}
                  className={inputClass}
                  placeholder="Order before 10 PM for next-day delivery"
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Plan offer badge
                </label>

                <input
                  name="planOfferBadge"
                  value={product.planOfferBadge}
                  onChange={handleProductChange}
                  className={inputClass}
                  placeholder="Save 5% with subscription"
                />
              </div>

            </div>
          </section>

          {/* ADDITIONAL DETAILS */}

          <section className={sectionClass}>
            <h2 className="text-lg font-semibold text-left !text-[#1A4331] mb-5">
              Additional details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">

              <div>
                <label className={labelClass}>
                  Ingredients
                </label>

                <textarea
                  name="ingredients"
                  value={product.ingredients}
                  onChange={handleProductChange}
                  rows="3"
                  className={inputClass}
                  placeholder="List ingredients..."
                />
              </div>

              <div>
                <label className={labelClass}>
                  Storage instructions
                </label>

                <textarea
                  name="storageInstructions"
                  value={product.storageInstructions}
                  onChange={handleProductChange}
                  rows="3"
                  className={inputClass}
                  placeholder="Keep refrigerated..."
                />
              </div>

            </div>

            <div className="mt-5 flex flex-col gap-3">

              <label className="flex items-center gap-2 text-sm text-[#465247]">
                <input
                  type="checkbox"
                  name="isSubscriptionEligible"
                  checked={product.isSubscriptionEligible}
                  onChange={handleProductChange}
                  className="accent-[#1B4332] w-4 h-4"
                />
                Available for subscription
              </label>

              <label className="flex items-center gap-2 text-sm text-[#465247]">
                <input
                  type="checkbox"
                  name="isOneTimeEligible"
                  checked={product.isOneTimeEligible}
                  onChange={handleProductChange}
                  className="accent-[#1B4332] w-4 h-4"
                />
                Available for one-time orders
              </label>

              <label className="flex items-center gap-2 text-sm text-[#465247]">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={product.isFeatured}
                  onChange={handleProductChange}
                  className="accent-[#1B4332] w-4 h-4"
                />
                Show as featured product
              </label>

            </div>
          </section>

          {/* ERROR / SUCCESS */}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg">
              {success}
            </div>
          )}

          {/* ACTION BUTTONS */}

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">

            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="px-5 py-2.5 rounded-lg border border-[#E2E0D8] bg-white text-[#1A4331] text-sm font-medium hover:bg-[#F5F4EE]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save product
                </>
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};

export default AddProduct;
