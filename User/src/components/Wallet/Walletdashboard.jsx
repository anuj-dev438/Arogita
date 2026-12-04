
import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Check,
  Bell,
  RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  getWalletBalance,
  getWalletTransactions,
} from "../../services/walletService";

export default function Wallet() {
  const navigate = useNavigate();

  const [walletData, setWalletData] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const [activeFilter, setActiveFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch wallet balance
  const fetchWalletBalance = async () => {
    const response = await getWalletBalance();

    // ResponseUtil format: { success: true, data: {...} }
    const data = response?.data ?? response;

    setWalletData(data);
  };

  // Fetch transaction history
  const fetchTransactions = async (filter = activeFilter) => {
    const params = {
      page: 1,
      limit: 20,
      sortOrder: "desc",
    };

    if (filter === "CREDIT") {
      params.direction = "CREDIT";
    } else if (filter === "DEBIT") {
      params.direction = "DEBIT";
    }

    const response = await getWalletTransactions(params);

    const data = response?.data ?? response;

    // Handle common paginated response formats
    const transactionList =
      Array.isArray(data)
        ? data
        : data?.transactions ??
          data?.items ??
          data?.data ??
          [];

    setTransactions(transactionList);
  };

  // Load wallet data
  const loadWalletData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchWalletBalance(),
        fetchTransactions(activeFilter),
      ]);
    } catch (err) {
      console.error("Wallet API Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load wallet details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWalletData();
  }, []);

  // Filter transactions
  const handleFilterChange = async (filter) => {
    try {
      setActiveFilter(filter);
      setLoading(true);
      setError("");

      await fetchTransactions(filter);
    } catch (err) {
      console.error("Transaction API Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  // Format amount
  const formatAmount = (amount) => {
    return Number(amount ?? 0).toLocaleString("en-IN");
  };

  // Transaction direction
  const getTransactionType = (tx) => {
    if (tx.direction) {
      return tx.direction.toUpperCase();
    }

    if (Number(tx.amount) > 0) return "CREDIT";
    if (Number(tx.amount) < 0) return "DEBIT";

    return "ZERO";
  };

  // Transaction amount
  const getTransactionAmount = (tx) => {
    return Number(
      tx.displayAmount ?? Math.abs(Number(tx.amount ?? 0))
    );
  };

  if (loading && !walletData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9F9F6]">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-3 text-[#1b462e]" />
          <p className="text-gray-500 text-sm">
            Loading your wallet...
          </p>
        </div>
      </div>
    );
  }

  if (error && !walletData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9F9F6] p-6">
        <p className="text-red-600 mb-4">{error}</p>

        <button
          onClick={loadWalletData}
          className="bg-[#1b462e] text-white px-5 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Backend wallet fields
  const availableBalance = walletData?.availableBalance ?? 0;
  const reservedBalance = walletData?.reservedBalance ?? 0;
  const dailySpend = walletData?.dailySpend ?? 0;
  const longevity = walletData?.longevityDisplay ??
    `${walletData?.estimatedDaysLeft ?? 0} days`;
  const alertThreshold = walletData?.lowBalanceThreshold ?? 200;

  return (
    <div className="min-h-screen bg-[#F9F9F6] text-[#1A1A1A] font-sans p-6 md:p-12">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <header className="mb-1 text-left">
          <h1
            style={{
              color: "#1b462e",
              fontSize: "35px",
              lineHeight: "1.2",
              fontWeight: 600,
              marginBottom: "10px",
            }}
          >
            Wallet
          </h1>

          <p
            style={{
              color: "#6b7280",
              fontSize: "14px",
              marginTop: "8px",
            }}
          >
            Your wallet balance, daily spend and transactions.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Transactions */}
          <div className="lg:col-span-2 mt-4">

            <div className="flex justify-between items-center mb-4">
              <h2
                style={{
                  color: "#1b462e",
                  fontSize: "20px",
                  fontWeight: "600",
                }}
              >
                Transactions
              </h2>

              <button
                onClick={loadWalletData}
                className="text-sm text-[#1b462e] flex items-center gap-1"
              >
                <RefreshCw size={15} />
                Refresh
              </button>
            </div>

            {/* Filter Pills */}
            <div className="flex gap-2 mb-4">
              {[
                { label: "All", value: "ALL" },
                { label: "Credits", value: "CREDIT" },
                { label: "Debits", value: "DEBIT" },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => handleFilterChange(filter.value)}
                  className={`px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    activeFilter === filter.value
                      ? "bg-[#1c3324] text-white"
                      : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {/* Transaction List */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

              {transactions.length === 0 ? (
                <div className="p-10 text-center text-gray-400 text-sm">
                  No transactions found.
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {transactions.map((tx, index) => {
                    const type = getTransactionType(tx);
                    const amount = getTransactionAmount(tx);

                    return (
                      <li
                        key={tx.id || index}
                        className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-4">

                          {/* Icon */}
                          <div
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                              type === "DEBIT"
                                ? "bg-orange-50 text-orange-500"
                                : "bg-green-50 text-green-600"
                            }`}
                          >
                            {type === "DEBIT" ? (
                              <ArrowUpRight size={18} />
                            ) : type === "ZERO" ? (
                              <Check size={18} />
                            ) : (
                              <ArrowDownLeft size={18} />
                            )}
                          </div>

                          {/* Text */}
                          <div>
                            <p className="font-medium text-sm text-gray-900">
                              {tx.title || tx.description || tx.type || "Wallet Transaction"}
                            </p>

                            <p className="text-xs text-gray-400 mt-0.5">
                              {tx.date || (
                                tx.createdAt
                                  ? new Date(tx.createdAt).toLocaleString("en-IN")
                                  : "Date unavailable"
                              )}
                              {" · "}
                              {tx.reference || tx.id || ""}
                            </p>
                          </div>
                        </div>

                        {/* Amount */}
                        <div
                          className={`font-semibold text-sm ${
                            type === "DEBIT"
                              ? "text-gray-900"
                              : "text-green-600"
                          }`}
                        >
                          {type === "ZERO" ? (
                            "₹0"
                          ) : type === "DEBIT" ? (
                            `− ₹${formatAmount(amount)}`
                          ) : (
                            `+ ₹${formatAmount(amount)}`
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Right Column: Balance & Alerts */}
          <div className="lg:col-span-1 space-y-4">

            {/* Balance Card */}
            <div className="bg-[#2D5A1B] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">

              <p className="text-sm text-green-100/80 mb-1">
                Available balance
              </p>

              <h2 className="text-4xl font-bold mb-6">
                ₹{formatAmount(availableBalance)}
              </h2>

              <div className="grid grid-cols-3 gap-4 mb-8">

                <div>
                  <p className="text-xs text-green-100/70 mb-1">
                    Reserved
                  </p>
                  <p className="font-semibold text-sm">
                    ₹{formatAmount(reservedBalance)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-green-100/70 mb-1">
                    Daily spend
                  </p>
                  <p className="font-semibold text-sm">
                    ₹{formatAmount(dailySpend)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-green-100/70 mb-1">
                    Lasts
                  </p>
                  <p className="font-semibold text-sm">
                    {longevity}
                  </p>
                </div>

              </div>

              <button
                disabled={walletData?.isFrozen}
                className="w-full bg-[#F4C150] hover:bg-[#e0b046] disabled:opacity-50 disabled:cursor-not-allowed text-[#2D5A1B] font-semibold py-2.5 rounded-xl transition-colors text-sm"
                onClick={() => navigate("/AddMoney")}
              >
                + Add money
              </button>

              {walletData?.isFrozen && (
                <p className="text-xs text-red-100 mt-3">
                  Your wallet is currently frozen.
                </p>
              )}
            </div>

            {/* Alert Box */}
            <div className="bg-[#FCF5E3] rounded-xl p-4 flex items-start gap-3">
              <Bell size={18} className="text-gray-700 mt-0.5 shrink-0" />

              <p className="text-xs text-gray-700 leading-relaxed">
                {walletData?.alertMessage ||
                  `We'll alert you when balance drops below ₹${formatAmount(alertThreshold)}.`}
              </p>
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>Aarogita · Freshness, delivered daily.</p>

          <div className="flex gap-2">
            <a href="#" className="hover:text-gray-600">
              Help & support
            </a>
            <span>·</span>
            <a href="#" className="hover:text-gray-600">
              Your privacy
            </a>
          </div>
        </footer>

      </div>
    </div>
  );
}
