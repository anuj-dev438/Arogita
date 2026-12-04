
import React, { useEffect, useState } from "react";
import { Check, Lock, RefreshCw } from "lucide-react";

import {
  getWalletBalance,
  estimateWalletTopup,
  topUpWallet,
} from "../../services/walletService";

import {
  initiatePayment,
  verifyPayment,
} from "../../services/payments";

const paymentMethods = [
  {
    id: "UPI",
    name: "UPI",
    description: "Google Pay, PhonePe, Paytm etc.",
  },
  {
    id: "CARD",
    name: "Credit / Debit Card",
    description: "Visa, Mastercard and RuPay",
  },
  {
    id: "NET_BANKING",
    name: "Net Banking",
    description: "Pay directly through your bank",
  },
];

const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

const loadRazorpayScript = () =>
  new Promise((resolve) => {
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

const getResponseData = (response) => {
  return response?.data ?? response;
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

export default function AddMoney() {
  const [amount, setAmount] = useState("1000");
  const [selectedMethod, setSelectedMethod] = useState("UPI");

  const [walletInfo, setWalletInfo] = useState(null);
  const [quickAmounts, setQuickAmounts] = useState([
    500, 1000, 2000, 5000,
  ]);
  const [estimate, setEstimate] = useState(null);

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN").format(Number(value) || 0);

  // Fetch wallet details
  const fetchWalletInfo = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getWalletBalance();
      const data = getResponseData(response);

      setWalletInfo(data);

      if (
        Array.isArray(data?.presetTopupAmounts) &&
        data.presetTopupAmounts.length > 0
      ) {
        setQuickAmounts(data.presetTopupAmounts);
      }
    } catch (err) {
      console.error("Wallet API Error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWalletInfo();
  }, []);

  // Fetch top-up estimate
  useEffect(() => {
    const numericAmount = Number(amount);

    if (
      !numericAmount ||
      numericAmount < 100 ||
      numericAmount > 50000
    ) {
      setEstimate(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await estimateWalletTopup(numericAmount);
        setEstimate(getResponseData(response));
      } catch (err) {
        console.error("Top-up estimate error:", err);
        setEstimate(null);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [amount]);

  const handleAmountChange = (event) => {
    const value = event.target.value;

    if (value === "" || /^\d+$/.test(value)) {
      setAmount(value);
      setError("");
      setMessage("");
    }
  };

  // Handle Razorpay Checkout
  const handlePayment = async () => {
    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount < 100) {
      setError("Minimum wallet top-up amount is ₹100.");
      return;
    }

    if (numericAmount > 50000) {
      setError("Maximum wallet top-up amount is ₹50,000.");
      return;
    }

    if (walletInfo?.isFrozen) {
      setError("Your wallet is frozen. Please contact support.");
      return;
    }

    if (!RAZORPAY_KEY_ID) {
      setError(
        "Razorpay Key ID is missing. Please configure VITE_RAZORPAY_KEY_ID."
      );
      return;
    }

    try {
      setPaying(true);
      setError("");
      setMessage("");

      // Step 1: Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout.");
      }

      // Step 2: Create pending wallet transaction
      const walletResponse = await topUpWallet({
        amount: numericAmount,
        paymentMethod: selectedMethod,
        idempotencyKey: crypto.randomUUID(),
      });

      const walletTransaction = getResponseData(walletResponse);

      const walletTransactionId = walletTransaction?.id;

      if (!walletTransactionId) {
        throw new Error(
          "Wallet transaction ID was not returned by the server."
        );
      }

      // Step 3: Initiate Razorpay payment
      const paymentResponse = await initiatePayment({
        walletTransactionId,
        amount: numericAmount,
        method: selectedMethod,
        idempotencyKey: crypto.randomUUID(),
      });

      const payment = getResponseData(paymentResponse);

      const internalPaymentId = payment?.id;
      const razorpayOrderId = payment?.providerOrderId;

      if (!internalPaymentId || !razorpayOrderId) {
        throw new Error(
          "Payment ID or Razorpay Order ID is missing from the server response."
        );
      }

      // Step 4: Open Razorpay Checkout
      const options = {
        key: RAZORPAY_KEY_ID,
        amount: Math.round(numericAmount * 100),
        currency: payment.currency || "INR",
        name: "Aarogita Milk Dairy",
        description: "Wallet Top-up",
        order_id: razorpayOrderId,

        handler: async (razorpayResponse) => {
          try {
            setError("");
            setMessage("Verifying your payment...");

            // Step 5: Verify payment on backend
            const verificationResponse = await verifyPayment(
              internalPaymentId,
              {
                paymentId: internalPaymentId,
                providerPaymentId:
                  razorpayResponse.razorpay_payment_id,
                providerSignature:
                  razorpayResponse.razorpay_signature,
              }
            );

            const verification = getResponseData(
              verificationResponse
            );

            if (
              verification?.success === false ||
              verification?.payment?.status === "FAILED"
            ) {
              throw new Error("Payment verification failed.");
            }

            // Step 6: Refresh wallet after verification
            await fetchWalletInfo();

            setMessage(
              "Payment successful! Money has been added to your wallet."
            );
          } catch (err) {
            console.error("Payment verification error:", err);

            setError(
              "Payment was received, but verification is pending. Please check your wallet before trying again."
            );
            setMessage("");
          } finally {
            setPaying(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaying(false);
            setMessage(
              "Payment window closed. If you completed payment, check your wallet before retrying."
            );
          },
        },

        theme: {
          color: "#1E5C3E",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        console.error("Razorpay payment failed:", response.error);

        setError(
          response.error?.description ||
            "Payment failed. Please try again."
        );
        setMessage("");
        setPaying(false);
      });

      razorpay.open();
    } catch (err) {
      console.error("Wallet Top-up Error:", err);
      setError(getErrorMessage(err));
      setPaying(false);
    }
  };

  const currentBalance = walletInfo?.balance ?? 0;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1A1A1A] font-sans p-6 md:p-12">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="mb-8 text-left">
          <h1
            style={{
              color: "#1b462e",
              fontSize: "35px",
              lineHeight: "1.2",
              fontWeight: 600,
              marginBottom: "10px",
            }}
          >
            Add Money
          </h1>

          <p className="text-gray-500 text-sm mt-2">
            Add funds to your delivery wallet.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-4">

            {/* Amount Card */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 flex flex-col items-center justify-center min-h-[300px]">

              <p className="text-xs text-gray-500 mb-4">
                Enter amount
              </p>

              <div className="flex items-center justify-center text-gray-900 mb-4">
                <span className="text-4xl font-bold mr-2">
                  ₹
                </span>

                <input
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={handleAmountChange}
                  placeholder="Enter amount"
                  className="w-40 max-w-[70%] text-3xl font-bold outline-none border-b-2 border-transparent focus:border-[#1E5C3E] bg-transparent text-gray-900 placeholder:text-gray-300"
                />
              </div>

              <p className="text-xs text-gray-400 mb-8">
                Current balance ₹
                {loading ? "..." : formatCurrency(currentBalance)}
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                {quickAmounts.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAmount(String(value))}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                      Number(amount) === value
                        ? "bg-[#1E5C3E] text-white border-[#1E5C3E]"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {Number(amount) === value
                      ? `₹${formatCurrency(value)}`
                      : `+ ₹${formatCurrency(value)}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Estimate */}
            <div className="bg-[#E6F2ED] rounded-xl p-4 flex items-center gap-3 text-[#1E5C3E]">
              <Check size={16} strokeWidth={3} />

              <p className="text-sm font-medium">
                {estimate?.coverageSummary ||
                  (estimate?.daysCovered != null
                    ? `₹${formatCurrency(amount)} may cover approximately ${estimate.daysCovered} days.`
                    : "Enter an amount to calculate your estimated wallet coverage.")}
              </p>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">

            <h2 className="text-sm font-semibold mb-4 text-gray-800">
              Pay with
            </h2>

            {/* Payment Methods */}
            <div className="space-y-3 mb-6">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                    selectedMethod === method.id
                      ? "border-gray-300 bg-white"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                >
                  <div className="pt-0.5">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={selectedMethod === method.id}
                      onChange={() => setSelectedMethod(method.id)}
                      className="hidden"
                    />

                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        selectedMethod === method.id
                          ? "border-[#1E5C3E]"
                          : "border-gray-300"
                      }`}
                    >
                      {selectedMethod === method.id && (
                        <div className="w-2 h-2 rounded-full bg-[#1E5C3E]" />
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {method.name}
                    </p>

                    <p className="text-xs text-gray-500 mt-0.5">
                      {method.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            {/* Secure Note */}
            <div className="bg-[#F3F4F6] rounded-xl p-4 flex items-center gap-3 mb-4">
              <Lock size={16} className="text-gray-500" />

              <p className="text-xs text-gray-600">
                Secure payment · funds are credited only after server-side confirmation.
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-600 mb-3">
                {error}
              </p>
            )}

            {message && (
              <p className="text-sm text-green-700 mb-3">
                {message}
              </p>
            )}

            {/* Pay Button */}
            <button
              type="button"
              onClick={handlePayment}
              disabled={
                paying ||
                loading ||
                !amount ||
                Number(amount) < 100 ||
                Number(amount) > 50000 ||
                walletInfo?.isFrozen
              }
              className="w-full bg-[#1E5C3E] hover:bg-[#15442d] disabled:bg-gray-400 text-white font-medium py-3 rounded-xl transition-colors text-sm shadow-sm flex items-center justify-center gap-2"
            >
              {paying ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay ₹${formatCurrency(amount)}`
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>Aarogita · Freshness, delivered daily.</p>

          <div className="flex gap-2">
            <span>Help & support</span>
            <span>·</span>
            <span>Your privacy</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
