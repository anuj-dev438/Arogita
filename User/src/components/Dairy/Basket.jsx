
import React, { useEffect, useState } from "react";
import {
  Minus,
  Plus,
  Info,
  ChevronRight,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  deliveryDates,
  deliveryAddress,
} from "../../Data/data";

import {
  getCart,
  updateCartItem,
  removeCartItem,
  checkout,
} from "../../services/cart";

const Basket = () => {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [activeDate, setActiveDate] = useState("d1");

  const [loading, setLoading] = useState(true);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");

  // Fetch backend cart
  const fetchCart = async () => {
    try {
      setError("");

      const response = await getCart();
      const cartData = response.data;

      setItems(
        (cartData.items || []).map((item) => ({
          ...item,
          name: item.productName,
          weight: item.packSizeLabel || item.variantName || "",
          price: Number(item.unitPrice),
          quantity: Number(item.quantity),
          lineTotal: Number(item.lineTotal),
        }))
      );
    } catch (err) {
      console.error("Fetch Cart Error:", err);
      setError(err.message || "Unable to load your basket.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Increase / decrease quantity using API
  const handleQuantityChange = async (item, type) => {
    const newQuantity =
      type === "inc"
        ? item.quantity + 1
        : item.quantity - 1;

    if (newQuantity < 0.001) return;

    try {
      setUpdatingItem(item.id);

      await updateCartItem(item.id, newQuantity);

      await fetchCart();
    } catch (err) {
      console.error("Update Cart Error:", err);
      alert(err.message || "Unable to update quantity.");
    } finally {
      setUpdatingItem(null);
    }
  };

  // Remove product using API
  const handleRemove = async (itemId) => {
    try {
      setRemovingItem(itemId);

      await removeCartItem(itemId);

      await fetchCart();
    } catch (err) {
      console.error("Remove Cart Error:", err);
      alert(err.message || "Unable to remove product.");
    } finally {
      setRemovingItem(null);
    }
  };

  // Calculate totals
  const itemTotal = items.reduce(
    (total, item) =>
      total + Number(item.lineTotal ?? item.price * item.quantity),
    0
  );

  const itemsCount = items.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  const deliveryCharge = 0;
  const grandTotal = itemTotal + deliveryCharge;

  // Place order using checkout API
  const handlePlaceOrder = async () => {
  if (items.length === 0 || placingOrder) return;

  try {
    setPlacingOrder(true);

    // Fetch latest cart to get actual backend delivery date and address
    const cartResponse = await getCart();
    const cartData = cartResponse.data;

    const addressId = cartData?.deliveryAddress?.id;
    const scheduledFor = cartData?.selectedDeliveryDate;

    if (!addressId) {
      throw new Error(
        "Please add a delivery address before placing your order."
      );
    }

    if (!scheduledFor) {
      throw new Error("Delivery date is not available.");
    }

    // Create order with external payment
    const response = await checkout({
      addressId,
      scheduledFor,
      paymentMethod: "EXTERNAL",
      idempotencyKey: crypto.randomUUID(),
    });

    console.log("Checkout Response:", response);

    // Backend CartService returns orderId directly inside data
    const orderId = response?.data?.orderId;

    if (!orderId) {
      throw new Error("Order ID was not returned by backend.");
    }

    // Navigate to existing Payment page
    navigate("/payment", {
      state: {
        orderId,
      },
    });

  } catch (err) {
    console.error("Place Order Error:", err);
    alert(err.message || "Unable to place your order.");
  } finally {
    setPlacingOrder(false);
  }
};
  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">

      <div className="max-w-6xl mx-auto w-full px-2 sm:px-4 py-4 flex-grow">

        {/* Header */}
        <div className="mb-8 text-left">
          <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-1">
            Your Basket
          </h1>

          <p className="text-sm text-gray-500">
            Review your daily order.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-16 text-[#1b462e] font-semibold">
            Loading your basket...
          </div>
        )}

        {/* API Error */}
        {!loading && error && (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>

            <button
              onClick={fetchCart}
              className="bg-[#1b462e] text-white px-5 py-2 rounded-xl"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">

              {/* Items List */}
              <div className="space-y-4">

                {items.length === 0 ? (
                  <div
                    onClick={() => navigate("/shop")}
                    className="bg-white rounded-2xl p-10 text-center border border-gray-100 cursor-pointer"
                  >
                    <ShoppingBag
                      size={45}
                      className="mx-auto text-[#d6bd85] mb-3"
                    />

                    <h3 className="font-semibold text-lg text-gray-800">
                      Your basket is empty
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      Add some fresh products from our Dairy Store.
                    </p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl p-4 flex items-center border border-gray-100 shadow-sm"
                    >

                      {/* Product Image / Icon */}
                      <div className="w-16 h-16 bg-[#FFF3C4] rounded-xl flex items-center justify-center text-2xl mr-4 overflow-hidden">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ShoppingBag className="text-[#1b462e]" />
                        )}
                      </div>

                      {/* Product Details */}
                      <div className="flex-grow text-left">
                        <h3 className="font-semibold text-gray-900">
                          {item.name}
                        </h3>

                        <p className="text-gray-500 text-sm mt-1">
                          {item.weight}
                        </p>

                        <p className="text-[#1b462e] font-bold text-sm mt-1">
                          ₹{item.price}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          Subtotal: ₹
                          {Number(
                            item.lineTotal ??
                            item.price * item.quantity
                          ).toFixed(2)}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex flex-col items-end gap-3">

                        <div className="flex items-center border border-gray-200 rounded-lg px-2 py-1 gap-3">

                          <button
                            disabled={
                              updatingItem === item.id ||
                              item.quantity <= 1
                            }
                            onClick={() =>
                              handleQuantityChange(item, "dec")
                            }
                            className="text-gray-500 hover:text-[#1b462e] disabled:opacity-40"
                          >
                            <Minus size={16} />
                          </button>

                          <span className="font-medium text-sm w-4 text-center">
                            {item.quantity}
                          </span>

                          <button
                            disabled={updatingItem === item.id}
                            onClick={() =>
                              handleQuantityChange(item, "inc")
                            }
                            className="text-gray-500 hover:text-[#1b462e] disabled:opacity-40"
                          >
                            <Plus size={16} />
                          </button>

                        </div>

                        <button
                          disabled={removingItem === item.id}
                          onClick={() => handleRemove(item.id)}
                          className="text-red-500 text-xs flex items-center gap-1 hover:text-red-700 disabled:opacity-50"
                        >
                          <Trash2 size={13} />
                          {removingItem === item.id
                            ? "Removing..."
                            : "Remove"}
                        </button>

                      </div>
                    </div>
                  ))
                )}

              </div>

              {/* Delivery Date */}
              {items.length > 0 && (
                <>
                  <div className="pt-4">
                    <h3 className="font-semibold text-sm mb-3">
                      Delivery date
                    </h3>

                    <div className="flex flex-wrap gap-2">
                      {deliveryDates.map((date) => (
                        <button
                          key={date.id}
                          onClick={() => setActiveDate(date.id)}
                          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                            activeDate === date.id
                              ? "bg-[#1b462e] text-white"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          }`}
                        >
                          {date.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Info Banner */}
                  <div className="bg-[#fef8e6] text-[#8b6d2b] p-3 rounded-lg flex items-center gap-2 text-sm border border-[#fdf1cc]">
                    <Info size={16} />

                    <span>
                      Order by 10:00 PM tonight for delivery tomorrow morning.
                    </span>
                  </div>
                </>
              )}

            </div>

            {/* Right Column */}
            <div className="lg:col-span-1 space-y-4">

              {/* Address Card */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-2">
                  Delivery address
                </h3>

                <p className="text-sm text-gray-700">
                  <span className="font-medium">
                    {deliveryAddress.type}
                  </span>{" "}
                  - {deliveryAddress.address}
                </p>

                <button
                  onClick={() => navigate("/SavedAddress")}
                  className="text-xs font-semibold text-[#1b462e] mt-4 flex items-center hover:underline"
                >
                  Change address
                  <ChevronRight size={14} className="ml-1" />
                </button>
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">

                <h3 className="font-semibold text-gray-800 mb-4">
                  Order summary
                </h3>

                <div className="space-y-3 text-sm text-gray-600 border-b border-gray-100 pb-4 mb-4">

                  <div className="flex justify-between">
                    <span>Items ({itemsCount})</span>

                    <span className="font-medium text-gray-900">
                      ₹{itemTotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Discount</span>

                    <span className="font-medium text-gray-900">
                      ₹0
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Delivery</span>

                    <span className="font-medium text-green-600">
                      Free
                    </span>
                  </div>

                </div>

                <div className="flex justify-between items-center mb-5 font-bold text-gray-900 text-lg">
                  <span>Total</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>

                <button
                  disabled={items.length === 0 || placingOrder}
                  onClick={handlePlaceOrder}
                  className="w-full bg-[#1b462e] hover:bg-[#143923] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors"
                >
                  {placingOrder ? "Placing Order..." : "Place order"}
                </button>

              </div>

            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-8 py-6 bg-[#fcfaf4]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">

          <div className="mb-4 md:mb-0">
            <span className="font-semibold text-gray-700">
              Aarogita
            </span>{" "}
            - Freshness, delivered daily.
          </div>

          <div className="flex gap-4">
            <a href="#" className="hover:text-gray-800">
              Help & support
            </a>

            <span>•</span>

            <a href="#" className="hover:text-gray-800">
              Your privacy
            </a>
          </div>

        </div>
      </footer>

    </div>
  );
};

export default Basket;
