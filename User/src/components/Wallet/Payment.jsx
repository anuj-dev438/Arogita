
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ShieldCheck,
  Wallet,
  Smartphone,
  CreditCard,
  Building2,
  CheckCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  calculateCheckoutPayment,
  initiatePayment,
  verifyPayment,
} from "../../services/payments";

// Razorpay checkout script loader
const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const getApiData = (response) => {
  return response?.data ?? response;
};

const paymentOptions = [
  {
    id: "UPI",
    title: "UPI",
    description: "Google Pay, PhonePe, Paytm and more",
    icon: Smartphone,
  },
  {
    id: "CARD",
    title: "Debit / Credit Card",
    description: "Visa, Mastercard, RuPay",
    icon: CreditCard,
  },
  {
    id: "NET_BANKING",
    title: "Net Banking",
    description: "Pay using your bank account",
    icon: Building2,
  },
  {
    id: "WALLET",
    title: "Aarogita Wallet",
    description: "Pay directly using your wallet balance",
    icon: Wallet,
  },
];

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    orderId,
    items = [],
    itemTotal = 0,
    deliveryCharge = 0,
    discountAmount = 0,
    activeDate,
  } = location.state || {};

  const [selectedMethod, setSelectedMethod] = useState("UPI");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Fetch checkout summary from backend
  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError("");

        const payload = orderId
          ? { orderId }
          : {
              subtotal: Number(itemTotal),
              deliveryFee: Number(deliveryCharge),
              discountAmount: Number(discountAmount),
            };

        const response = await calculateCheckoutPayment(payload);
        const data = getApiData(response);

        setSummary(data);
      } catch (err) {
        console.error("Checkout summary error:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load payment summary. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [orderId, itemTotal, deliveryCharge, discountAmount]);

  const availableMethods =
    summary?.availablePaymentMethods || [
      "UPI",
      "CARD",
      "NET_BANKING",
      "WALLET",
    ];

  const walletBalance = Number(summary?.walletBalance || 0);
  const totalAmount = Number(summary?.total ?? itemTotal);
  const canPayWithWallet =
    summary?.canPayWithWallet ?? walletBalance >= totalAmount;

  const formatPrice = (amount) => {
    return `₹${Number(amount || 0).toFixed(2)}`;
  };

  // Verify payment on backend
  const verifyOnBackend = async (
    payment,
    providerPaymentId,
    providerSignature
  ) => {
    const response = await verifyPayment(payment.id, {
      providerPaymentId,
      providerSignature,
    });

    const result = getApiData(response);

    if (!result?.success) {
      throw new Error("Payment verification failed.");
    }

    setSuccess(true);
    return result;
  };

  // Open Razorpay checkout
  const openRazorpayCheckout = async (payment) => {
    const loaded = await loadRazorpay();

    if (!loaded) {
      throw new Error("Unable to load Razorpay. Check your internet connection.");
    }

    const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (!keyId) {
      throw new Error(
        "Razorpay Key ID is missing. Add VITE_RAZORPAY_KEY_ID to your frontend .env file."
      );
    }

    const razorpay = new window.Razorpay({
      key: keyId,
      amount: Math.round(Number(payment.amount) * 100),
      currency: payment.currency || "INR",
      name: "Aarogita Milk Dairy",
      description: "Payment for your Aarogita order",
      order_id: payment.providerOrderId,

      handler: async (razorpayResponse) => {
        try {
          await verifyOnBackend(
            payment,
            razorpayResponse.razorpay_payment_id,
            razorpayResponse.razorpay_signature
          );

          alert("Payment successful! Your order is confirmed.");
          navigate("/my-orders");
        } catch (err) {
          console.error("Verification error:", err);
          setError(
            err.response?.data?.message ||
              err.message ||
              "Payment verification failed."
          );
        } finally {
          setPaying(false);
        }
      },

      prefill: {},
      theme: {
        color: "#1b462e",
      },

      modal: {
        ondismiss: () => {
          setPaying(false);
        },
      },
    });

    razorpay.open();
  };

  // Development-only simulated payment
  const simulateDevelopmentPayment = async (payment) => {
    const confirmed = window.confirm(
      "Development mode: This is a simulated payment. No real money will be charged. Continue?"
    );

    if (!confirmed) {
      setPaying(false);
      return;
    }

    await verifyOnBackend(
      payment,
      `pay_dev_${Date.now()}`,
      "development_signature"
    );

    alert("Simulated payment successful! Your order is confirmed.");
    navigate("/my-orders");
  };

  // Main payment handler
  const handlePayment = async () => {
    if (!orderId) {
      setError(
        "Order ID is missing. Please go back to your basket and create your order first."
      );
      return;
    }

    if (!summary || totalAmount <= 0) {
      setError("Invalid payment amount.");
      return;
    }

    if (!availableMethods.includes(selectedMethod)) {
      setError("This payment method is not currently available.");
      return;
    }

    if (selectedMethod === "WALLET" && !canPayWithWallet) {
      setError("Insufficient wallet balance.");
      return;
    }

    try {
      setPaying(true);
      setError("");

      const paymentPayload = {
        orderId,
        amount: totalAmount,
        method: selectedMethod,
        idempotencyKey: crypto.randomUUID(),
        serviceFee: Number(summary.serviceFee || 0),
      };

      const response = await initiatePayment(paymentPayload);
      const payment = getApiData(response);

      if (!payment?.id) {
        throw new Error("Payment could not be initiated.");
      }

      // Wallet payments are completed directly by the backend
      if (selectedMethod === "WALLET") {
        if (payment.status !== "SUCCESS") {
          throw new Error("Wallet payment was not completed.");
        }

        setSuccess(true);
        alert("Wallet payment successful! Your order is confirmed.");
        navigate("/my-orders");
        return;
      }

      // Backend creates simulated Razorpay orders in development
      if (payment.providerOrderId?.startsWith("order_dev_")) {
        await simulateDevelopmentPayment(payment);
        return;
      }

      // Actual Razorpay checkout
      await openRazorpayCheckout(payment);
    } catch (err) {
      console.error("Payment error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Something went wrong while processing payment."
      );

      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fffdf5]">
        <Loader2 className="animate-spin text-[#1b462e]" size={38} />
        <p className="mt-3 text-gray-600">Loading payment details...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffdf5] pb-12">
      {/* Header */}
      <header className=" text-white px-2 py-4">
        <div className="max-w-6xl  flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="hover:bg-white/10 p-2 rounded-full"
            aria-label="Go back"
          >
            <ArrowLeft size={23} />
          </button>

          <div>
            <h1 className="!text-3xl md:text-2xl font-bold !text-[#1b462e] !mb-2">
              Secure Payment
            </h1>
            <p className="text-sm text-gray-600">
              Complete your Aarogita order
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">

          {/* Payment methods */}
          <section className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-7 text-left ">
              <h2 className="text-xl font-bold !text-[#1b462e]">
                Select Payment Method
              </h2>

              <p className="text-sm text-gray-500 mt-1 !mb-6">
                Choose how you want to pay for your order.
              </p>

              <div className="space-y-3">
                {paymentOptions.map((option) => {
                  const Icon = option.icon;
                  const isAvailable =
                    availableMethods.includes(option.id);

                  const isWalletInsufficient =
                    option.id === "WALLET" && !canPayWithWallet;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={!isAvailable || isWalletInsufficient || paying}
                      onClick={() => {
                        setSelectedMethod(option.id);
                        setError("");
                      }}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition
                        ${
                          selectedMethod === option.id
                            ? "border-[#1b462e] bg-[#f3f8f1]"
                            : "border-gray-200 hover:border-gray-300"
                        }
                        ${
                          !isAvailable || isWalletInsufficient
                            ? "opacity-50 cursor-not-allowed"
                            : ""
                        }`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-[#fff3c4] flex items-center justify-center text-[#1b462e]">
                        <Icon size={24} />
                      </div>

                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {option.title}
                        </h3>

                        <p className="text-sm text-gray-500">
                          {option.description}
                        </p>

                        {option.id === "WALLET" && (
                          <p className="text-xs text-[#1b462e] mt-1 font-medium">
                            Available balance: {formatPrice(walletBalance)}
                            {isWalletInsufficient && " (Insufficient balance)"}
                          </p>
                        )}
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          selectedMethod === option.id
                            ? "border-[#1b462e]"
                            : "border-gray-300"
                        }`}
                      >
                        {selectedMethod === option.id && (
                          <div className="w-2.5 h-2.5 rounded-full bg-[#1b462e]" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {error && (
                <div className="mt-5 flex gap-2 items-start bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                  <p className="text-sm">{error}</p>
                </div>
              )}

              {success && (
                <div className="mt-5 flex gap-2 items-center bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg">
                  <CheckCircle size={20} />
                  <p className="text-sm font-medium">
                    Payment successful!
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handlePayment}
                disabled={paying || !orderId || !summary}
                className="w-full mt-7 bg-[#1b462e] hover:bg-[#12351f] disabled:opacity-60 text-white font-semibold py-4 rounded-xl flex justify-center items-center gap-2 transition"
              >
                {paying ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Processing...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={20} />
                    Pay {formatPrice(totalAmount)}
                  </>
                )}
              </button>

              {!orderId && (
                <p className="text-sm text-red-600 mt-3 text-center">
                  Order ID missing. Please create your order from the basket first.
                </p>
              )}

              <div className="mt-5 flex justify-center items-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={16} className="text-green-700" />
                Secure payment processing
              </div>
            </div>
          </section>

          {/* Order summary */}
          <aside>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-5">
              <h2 className="text-xl font-bold !text-[#1b462e] mb-5">
                Order Summary
              </h2>

              {items.length > 0 && (
                <div className="space-y-3 mb-5">
                  {items.map((item, index) => (
                    <div
                      key={item.id || item.productId || index}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <span className="text-gray-600">
                        {item.name || item.product?.name || "Product"} ×
                        {item.quantity || 1}
                      </span>

                      <span className="font-medium text-gray-800">
                        {formatPrice(
                          Number(item.price || item.unitPrice || 0) *
                            Number(item.quantity || 1)
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-gray-200 pt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatPrice(summary?.subtotal ?? itemTotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Service Fee</span>
                  <span>{formatPrice(summary?.serviceFee)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span>{formatPrice(summary?.deliveryFee ?? deliveryCharge)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-green-700">
                    -{formatPrice(summary?.discountAmount ?? discountAmount)}
                  </span>
                </div>
              </div>

              <div className="border-t border-dashed border-gray-300 mt-5 pt-5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800">
                    Total Amount
                  </span>
                  <span className="text-2xl font-bold text-[#1b462e]">
                    {formatPrice(totalAmount)}
                  </span>
                </div>
              </div>

              {summary?.breakdownLabel && (
                <p className="text-xs text-gray-500 mt-4">
                  {summary.breakdownLabel}
                </p>
              )}

              {activeDate && (
                <p className="text-xs text-gray-500 mt-2">
                  Delivery date: {activeDate}
                </p>
              )}

              {orderId && (
                <p className="text-xs text-gray-400 mt-3 break-all">
                  Order ID: {orderId}
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>

      <footer className="text-center text-xs text-gray-500 mt-5 px-4">
        © {new Date().getFullYear()} Aarogita Milk Dairy. Freshness you can trust.
      </footer>
    </div>
  );
};

export default Payment;
