
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Search,
  ListFilter,
  Download,
  RefreshCw,
  RotateCcw,
  X,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  CheckCircle2,
  Lock,
  Unlock,
} from 'lucide-react';

import {
  getAdminPayments,
  refundPayment,
  freezeWallet,
  unfreezeWallet,
  reverseWalletTransaction,
} from '../../services/walletService';

const PAGE_LIMIT = 20;

const tabs = [
  { id: 'ALL', label: 'All payments' },
  { id: 'SUCCESS', label: 'Successful' },
  { id: 'REFUNDED', label: 'Refunded' },
  { id: 'PARTIALLY_REFUNDED', label: 'Partially refunded' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'FAILED', label: 'Failed' },
];

const WalletRefunds = ({ onExportLedger }) => {
  // ========================================
  // PAYMENT STATES
  // ========================================

  const [payments, setPayments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // ========================================
  // REFUND STATES
  // ========================================

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState('');

  // ========================================
  // WALLET FREEZE / UNFREEZE STATES
  // ========================================

  const [selectedWalletAction, setSelectedWalletAction] = useState(null);
  const [walletReason, setWalletReason] = useState('');
  const [walletActionLoading, setWalletActionLoading] = useState(false);
  const [walletActionError, setWalletActionError] = useState('');

  // ========================================
  // REVERSE TRANSACTION STATES
  // ========================================

  const [selectedReversePayment, setSelectedReversePayment] = useState(null);
  const [reverseReason, setReverseReason] = useState('');
  const [reverseLoading, setReverseLoading] = useState(false);
  const [reverseError, setReverseError] = useState('');

  const [successMessage, setSuccessMessage] = useState('');

  // ========================================
  // COMMON HELPERS
  // ========================================

  const getErrorMessage = (err, fallback) => {
    const candidates = [
      err?.response?.data?.message,
      err?.response?.data?.error,
      err?.message,
    ];

    for (const value of candidates) {
      if (typeof value === 'string' && value.trim()) {
        return value;
      }

      if (
        value &&
        typeof value === 'object' &&
        typeof value.message === 'string' &&
        value.message.trim()
      ) {
        return value.message;
      }
    }

    return fallback;
  };

  const formatAmount = (amount, currency = 'INR') => {
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency || 'INR',
        maximumFractionDigits: 2,
      }).format(Number(amount || 0));
    } catch {
      return `₹${Number(amount || 0).toFixed(2)}`;
    }
  };

  const formatDate = (date) => {
    if (!date) return '—';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return '—';

    return parsedDate.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'SUCCESS':
      case 'REFUNDED':
      case 'COMPLETED':
        return 'bg-[#E5F2E8] text-[#1D4E35]';

      case 'PARTIALLY_REFUNDED':
      case 'PENDING':
      case 'INITIATED':
        return 'bg-[#FBF0D9] text-[#A86A14]';

      case 'FAILED':
      case 'CANCELLED':
      case 'REVERSED':
        return 'bg-[#FBEAEA] text-[#B83232]';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    return (status || 'UNKNOWN').replaceAll('_', ' ');
  };

  // ========================================
  // PAYMENT RESPONSE NORMALIZATION
  // ========================================

  const extractPayments = (response) => {
    const payload = response?.data ?? response;

    if (Array.isArray(payload)) {
      return {
        records: payload,
        pagination: response?.pagination || null,
      };
    }

    const records =
      (Array.isArray(payload?.data) && payload.data) ||
      (Array.isArray(payload?.payments) && payload.payments) ||
      (Array.isArray(payload?.items) && payload.items) ||
      (Array.isArray(payload?.results) && payload.results) ||
      [];

    return {
      records,
      pagination:
        response?.pagination ||
        payload?.pagination ||
        payload?.meta?.pagination ||
        payload?.meta ||
        null,
    };
  };

  // ========================================
  // FETCH ADMIN PAYMENTS
  // ========================================

  const fetchPayments = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await getAdminPayments({
        page,
        limit: PAGE_LIMIT,
        sortBy: 'createdAt',
        sortOrder: 'desc',
        ...(activeTab !== 'ALL' && {
          status: activeTab,
        }),
      });

      const result = extractPayments(response);

      setPayments(result.records);
      setPagination(result.pagination);
    } catch (err) {
      console.error('Failed to fetch payments:', err);

      setError(
        getErrorMessage(err, 'Unable to load payment records.')
      );

      setPayments([]);
      setPagination(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, activeTab]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // ========================================
  // PAYMENT SEARCH
  // ========================================

 const filteredPayments = payments.filter((payment) => {
  const query = searchQuery.toLowerCase().trim();

  const matchesSearch =
    !query ||
    payment.id?.toLowerCase().includes(query) ||
    payment.user?.name?.toLowerCase().includes(query) ||
    payment.user?.email?.toLowerCase().includes(query);

  let matchesTab = true;

  if (activeTab === "REFUNDED") {
    matchesTab =
      payment.status === "REFUNDED" ||
      payment.status === "REVERSED" ||
      payment.metadata?.reversed === true ||
      payment.metadata?.status === "REVERSED";
  } else if (activeTab !== "ALL") {
    matchesTab = payment.status === activeTab;
  }

  return matchesSearch && matchesTab;
});
  // ========================================
  // PAYMENT STATISTICS
  // ========================================

  const stats = useMemo(() => {
    return [
      {
        id: 'total',
        label: 'Payments loaded',
        count: payments.length,
      },
      {
        id: 'successful',
        label: 'Successful payments',
        count: payments.filter(
          (payment) => payment.status === 'SUCCESS'
        ).length,
      },
      {
        id: 'refunded',
        label: 'Refunded payments',
        count: payments.filter(
          (payment) =>
            payment.status === 'REFUNDED' ||
            payment.status === 'PARTIALLY_REFUNDED'
        ).length,
      },
    ];
  }, [payments]);

  // ========================================
  // REFUND FUNCTIONS
  // ========================================

  const handleOpenRefund = (payment) => {
    setSelectedPayment(payment);
    setRefundAmount(String(Number(payment.amount)));
    setRefundReason('');
    setRefundError('');
  };

  const handleCloseRefund = () => {
    if (refundLoading) return;

    setSelectedPayment(null);
    setRefundAmount('');
    setRefundReason('');
    setRefundError('');
  };

  const handleSubmitRefund = async (e) => {
    e.preventDefault();

    if (!selectedPayment) return;

    const amount = Number(refundAmount);
    const originalAmount = Number(selectedPayment.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setRefundError('Please enter a valid refund amount.');
      return;
    }

    if (amount > originalAmount) {
      setRefundError('Refund amount cannot exceed payment amount.');
      return;
    }

    if (!refundReason.trim()) {
      setRefundError('Please enter a refund reason.');
      return;
    }

    if (selectedPayment.status !== 'SUCCESS') {
      setRefundError('Only successful payments can be refunded.');
      return;
    }

    try {
      setRefundLoading(true);
      setRefundError('');

      await refundPayment(
        selectedPayment.id,
        amount,
        refundReason.trim()
      );

      setSelectedPayment(null);
      setRefundAmount('');
      setRefundReason('');

      setSuccessMessage('Payment refund processed successfully.');

      await fetchPayments(true);
    } catch (err) {
      console.error('Refund failed:', err);

      setRefundError(
        getErrorMessage(err, 'Refund could not be processed.')
      );
    } finally {
      setRefundLoading(false);
    }
  };

  // ========================================
  // OPEN WALLET ACTION MODAL
  // ========================================

  const handleOpenWalletAction = (type, payment) => {
    if (!payment?.userId) {
      setError('Customer ID is missing. Wallet action cannot be performed.');
      return;
    }

    setSelectedWalletAction({
      type,
      payment,
    });

    setWalletReason('');
    setWalletActionError('');
  };

  const handleCloseWalletAction = () => {
    if (walletActionLoading) return;

    setSelectedWalletAction(null);
    setWalletReason('');
    setWalletActionError('');
  };

  // ========================================
  // FREEZE / UNFREEZE WALLET
  // ========================================

  const handleWalletAction = async (e) => {
    e.preventDefault();

    if (!selectedWalletAction) return;

    const { type, payment } = selectedWalletAction;
    const userId = payment.userId;

    if (!userId) {
      setWalletActionError('Customer ID is missing.');
      return;
    }

    if (type === 'FREEZE' && !walletReason.trim()) {
      setWalletActionError('Please enter a reason for freezing the wallet.');
      return;
    }

    try {
      setWalletActionLoading(true);
      setWalletActionError('');

      if (type === 'FREEZE') {
        await freezeWallet(userId, walletReason.trim());
        setSuccessMessage('Customer wallet frozen successfully.');
      } else {
        await unfreezeWallet(userId);
        setSuccessMessage('Customer wallet unfrozen successfully.');
      }

      setSelectedWalletAction(null);
      setWalletReason('');
    } catch (err) {
      console.error('Wallet action failed:', err);

      setWalletActionError(
        getErrorMessage(
          err,
          `Unable to ${type.toLowerCase()} customer wallet.`
        )
      );
    } finally {
      setWalletActionLoading(false);
    }
  };

  // ========================================
  // REVERSE TRANSACTION FUNCTIONS
  // ========================================

  const handleOpenReverse = (payment) => {
    const transactionId = payment?.metadata?.walletTransactionId;

    if (
      payment?.method !== 'WALLET' ||
      payment?.status !== 'SUCCESS' ||
      !transactionId
    ) {
      setError('This payment is not eligible for wallet reversal.');
      return;
    }

    setSelectedReversePayment(payment);
    setReverseReason('');
    setReverseError('');
  };

  const handleCloseReverse = () => {
    if (reverseLoading) return;

    setSelectedReversePayment(null);
    setReverseReason('');
    setReverseError('');
  };

  const handleReverseTransaction = async (e) => {
    e.preventDefault();

    if (!selectedReversePayment) return;

    const transactionId =
      selectedReversePayment.metadata?.walletTransactionId;

    if (!transactionId) {
      setReverseError('Wallet transaction ID is missing.');
      return;
    }

    if (!reverseReason.trim()) {
      setReverseError('Please enter a reason for reversing this transaction.');
      return;
    }

    if (selectedReversePayment.method !== 'WALLET') {
      setReverseError('Only wallet transactions can be reversed here.');
      return;
    }

    if (selectedReversePayment.status !== 'SUCCESS') {
      setReverseError('Only successful payments can be reversed.');
      return;
    }

    try {
      setReverseLoading(true);
      setReverseError('');

      await reverseWalletTransaction(
        transactionId,
        reverseReason.trim()
      );

      setSelectedReversePayment(null);
      setReverseReason('');

      setSuccessMessage('Wallet transaction reversed successfully.');

      await fetchPayments(true);
    } catch (err) {
      console.error('Transaction reversal failed:', err);

      setReverseError(
        getErrorMessage(err, 'Unable to reverse wallet transaction.')
      );
    } finally {
      setReverseLoading(false);
    }
  };

  // ========================================
  // EXPORT CSV
  // ========================================

  const handleExport = () => {
    if (onExportLedger) {
      onExportLedger(payments);
      return;
    }

    const headers = [
      'Payment ID',
      'Customer ID',
      'Order Number',
      'Amount',
      'Currency',
      'Method',
      'Status',
      'Wallet Transaction ID',
      'Created At',
    ];

    const rows = payments.map((payment) => [
      payment.id,
      payment.userId,
      payment.order?.orderNumber || payment.orderId || '',
      payment.amount,
      payment.currency,
      payment.method,
      payment.status,
      payment.metadata?.walletTransactionId || '',
      payment.createdAt,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? '').replaceAll('"', '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `aarogita-payments-page-${page}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // ========================================
  // PAGINATION
  // ========================================

  const totalPages =
    pagination?.totalPages ||
    pagination?.pages ||
    (pagination?.total && pagination?.limit
      ? Math.ceil(pagination.total / pagination.limit)
      : null);

  const totalRecords =
    pagination?.total ??
    pagination?.totalItems ??
    pagination?.totalRecords ??
    null;

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight text-left !mb-1 !text-[#1A4331]">
              Payments & refunds
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Monitor customer payments, manage refunds and control wallets.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchPayments(true)}
              disabled={refreshing}
              className="flex items-center gap-2 bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-sm font-medium px-4 py-2.5 rounded-lg disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={!payments.length}
              className="flex items-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Export ledger
            </button>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div className="flex items-center justify-between gap-3 bg-[#E5F2E8] border border-[#C9E2D0] text-[#1D4E35] rounded-lg p-3 mb-5 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMessage}
            </div>

            <button
              type="button"
              onClick={() => setSuccessMessage('')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* PAYMENT STATISTICS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {stats.map((stat) => (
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
              placeholder="Search payment, customer or order ID"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#1A4331] placeholder-[#8C9288] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="bg-white border border-[#E2E0D8] text-[#1A4331] p-2.5 rounded-lg">
            <ListFilter className="w-4 h-4" />
          </div>
        </div>

        {/* PAYMENT TABS */}

        <div className="flex flex-wrap items-center gap-2 mb-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPage(1);
                  setActiveTab(tab.id);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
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

        {/* PAYMENT LEDGER */}

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-medium text-left !text-[#1A4331]">
            Payment ledger
          </h2>

          <span className="text-xs text-[#6B7267]">
            {totalRecords !== null
              ? `${totalRecords} total records`
              : `${payments.length} loaded records`}
          </span>
        </div>

        {error && (
          <div className="flex items-center justify-between gap-2 bg-[#FBEAEA] border border-[#F2CACA] text-[#B83232] rounded-lg p-3 mb-4 text-sm">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>

            <button type="button" onClick={() => setError('')}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1400px]">
              <thead>
                <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">
                  <th className="py-3.5 px-4">Payment ID</th>
                  <th className="py-3.5 px-4">Customer ID</th>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Wallet controls</th>
                  <th className="py-3.5 px-4">Reverse</th>
                  <th className="py-3.5 px-4 text-right">Refund</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="10" className="py-12 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#1B4332]" />
                      <p className="text-xs text-[#6B7267] mt-2">
                        Loading payment records...
                      </p>
                    </td>
                  </tr>
                ) : filteredPayments.length > 0 ? (
                  filteredPayments.map((payment) => {
                    const canReverse =
                      payment.method === 'WALLET' &&
                      payment.status === 'SUCCESS' &&
                      Boolean(payment.metadata?.walletTransactionId);

                    return (
                      <tr
                        key={payment.id}
                        className="hover:bg-[#FAF9F5] transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="font-semibold text-xs text-[#1A4331]">
                            {payment.id || '—'}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="text-xs text-[#2D332C] max-w-[150px] break-all">
                            {payment.userId || '—'}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <div className="text-xs font-medium text-[#2D332C]">
                            {payment.order?.orderNumber ||
                              payment.orderId ||
                              '—'}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <span className="text-xs text-[#2D332C]">
                            {(payment.method || '—').replaceAll('_', ' ')}
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          <div className="text-xs font-semibold text-[#1A4331]">
                            {formatAmount(payment.amount, payment.currency)}
                          </div>
                        </td>

                        <td className="py-4 px-4">
                          <span className="text-xs text-[#6B7267]">
                            {formatDate(payment.createdAt)}
                          </span>
                        </td>

                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium ${getStatusBadgeStyle(payment.status)}`}
                          >
                            {getStatusLabel(payment.status)}
                          </span>
                        </td>

                        {/* WALLET CONTROLS */}

                        <td className="py-3 px-4">
                          {payment.userId ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenWalletAction('FREEZE', payment)
                                }
                                disabled={walletActionLoading}
                                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#FBEAEA] text-[#B83232] hover:bg-[#F5DADA] text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                              >
                                <Lock className="w-3.5 h-3.5" />
                                Freeze
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenWalletAction('UNFREEZE', payment)
                                }
                                disabled={walletActionLoading}
                                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#E5F2E8] text-[#1D4E35] hover:bg-[#D5EBDD] text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                Unfreeze
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-[#A0A49C]">
                              Customer ID unavailable
                            </span>
                          )}
                        </td>

                        {/* REVERSE TRANSACTION */}

                        <td className="py-3 px-4">
                          {canReverse ? (
                            <button
                              type="button"
                              onClick={() => handleOpenReverse(payment)}
                              disabled={reverseLoading}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FBF0D9] text-[#A86A14] hover:bg-[#F5E5C5] text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reverse
                            </button>
                          ) : (
                            <span className="text-xs text-[#A0A49C]">
                              —
                            </span>
                          )}
                        </td>

                        {/* REFUND */}

                        <td className="py-4 px-4 text-right">
                          {payment.status === 'SUCCESS' ? (
                            <button
                              type="button"
                              onClick={() => handleOpenRefund(payment)}
                              className="text-xs font-semibold text-[#1A4331] hover:underline whitespace-nowrap"
                            >
                              Refund payment
                            </button>
                          ) : (
                            <span className="text-xs text-[#A0A49C]">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="10"
                      className="py-12 text-center text-xs text-[#6B7267]"
                    >
                      No matching payment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAYMENT PAGINATION */}

          <div className="px-4 py-3 border-t border-[#EFECE4] bg-white flex items-center justify-between">
            <span className="text-xs text-[#6B7267]">
              Showing {filteredPayments.length} records
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1 || loading}
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="text-xs text-[#6B7267]">
                Page {page}
                {totalPages ? ` of ${totalPages}` : ''}
              </span>

              <button
                type="button"
                onClick={() => setPage((prev) => prev + 1)}
                disabled={
                  loading ||
                  (totalPages
                    ? page >= totalPages
                    : payments.length < PAGE_LIMIT)
                }
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================
          REFUND MODAL
      ======================================== */}

      {selectedPayment && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">

            <div className="flex items-center justify-between p-5 border-b border-[#E6E4DC]">
              <div>
                <h3 className="text-lg font-semibold text-[#1A4331]">
                  Refund payment
                </h3>

                <p className="text-xs text-[#6B7267] mt-1">
                  Process a refund for this payment.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseRefund}
                disabled={refundLoading}
                className="p-2 rounded-lg hover:bg-[#F5F4EE] disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitRefund} className="p-5">

              <div className="bg-[#F5F4EE] rounded-xl p-4 mb-5">
                <div className="text-xs text-[#6B7267]">
                  Payment ID
                </div>

                <div className="text-xs font-semibold text-[#1A4331] mt-1 break-all">
                  {selectedPayment.id}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-[#6B7267]">
                    Original payment
                  </span>

                  <span className="text-sm font-semibold text-[#1A4331]">
                    {formatAmount(
                      selectedPayment.amount,
                      selectedPayment.currency
                    )}
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-[#1A4331] mb-2">
                  Refund amount
                </label>

                <div className="relative">
                  <IndianRupee className="w-4 h-4 text-[#8C9288] absolute left-3 top-1/2 -translate-y-1/2" />

                  <input
                    type="number"
                    min="0.01"
                    max={Number(selectedPayment.amount)}
                    step="0.01"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    placeholder="Enter refund amount"
                    required
                    className="w-full border border-[#E2E0D8] rounded-lg pl-9 pr-3 py-3 text-sm text-[#1A4331] outline-none focus:border-[#1B4332]"
                  />
                </div>

                <p className="text-[11px] text-[#8C9288] mt-1">
                  Maximum:{' '}
                  {formatAmount(
                    selectedPayment.amount,
                    selectedPayment.currency
                  )}
                </p>
              </div>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-[#1A4331] mb-2">
                  Refund reason
                </label>

                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Enter reason for refund..."
                  rows="3"
                  maxLength={500}
                  required
                  className="w-full border border-[#E2E0D8] rounded-lg px-3 py-3 text-sm text-[#1A4331] outline-none focus:border-[#1B4332] resize-none"
                />

                <p className="text-[11px] text-[#8C9288] text-right mt-1">
                  {refundReason.length}/500
                </p>
              </div>

              {refundError && (
                <div className="flex items-start gap-2 bg-[#FBEAEA] text-[#B83232] rounded-lg p-3 mb-4 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {refundError}
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCloseRefund}
                  disabled={refundLoading}
                  className="flex-1 border border-[#E2E0D8] text-[#1A4331] rounded-lg py-3 text-sm font-medium hover:bg-[#F5F4EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={refundLoading}
                  className="flex-1 bg-[#1B4332] hover:bg-[#143326] text-white rounded-lg py-3 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {refundLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'Confirm refund'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================
          FREEZE / UNFREEZE WALLET MODAL
      ======================================== */}

      {selectedWalletAction && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">

            <div className="flex items-center justify-between p-5 border-b border-[#E6E4DC]">
              <div>
                <h3 className="text-lg font-semibold text-[#1A4331]">
                  {selectedWalletAction.type === 'FREEZE'
                    ? 'Freeze customer wallet'
                    : 'Unfreeze customer wallet'}
                </h3>

                <p className="text-xs text-[#6B7267] mt-1">
                  {selectedWalletAction.type === 'FREEZE'
                    ? 'This will apply a wallet restriction to the customer.'
                    : 'This will remove the wallet restriction from the customer.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseWalletAction}
                disabled={walletActionLoading}
                className="p-2 rounded-lg hover:bg-[#F5F4EE] disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleWalletAction} className="p-5">

              <div className="bg-[#F5F4EE] rounded-xl p-4 mb-5">
                <div className="text-xs text-[#6B7267]">
                  Customer ID
                </div>

                <div className="text-xs font-semibold text-[#1A4331] mt-1 break-all">
                  {selectedWalletAction.payment.userId}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-[#6B7267]">
                    Related payment
                  </span>

                  <span className="text-xs font-semibold text-[#1A4331]">
                    {selectedWalletAction.payment.order?.orderNumber ||
                      selectedWalletAction.payment.id}
                  </span>
                </div>
              </div>

              {selectedWalletAction.type === 'FREEZE' && (
                <div className="mb-5">
                  <label className="block text-xs font-semibold text-[#1A4331] mb-2">
                    Reason for freezing
                  </label>

                  <textarea
                    value={walletReason}
                    onChange={(e) => setWalletReason(e.target.value)}
                    placeholder="Enter reason for freezing this wallet..."
                    rows="3"
                    maxLength={500}
                    required
                    className="w-full border border-[#E2E0D8] rounded-lg px-3 py-3 text-sm text-[#1A4331] outline-none focus:border-[#1B4332] resize-none"
                  />

                  <p className="text-[11px] text-[#8C9288] text-right mt-1">
                    {walletReason.length}/500
                  </p>
                </div>
              )}

              {selectedWalletAction.type === 'UNFREEZE' && (
                <div className="bg-[#E5F2E8] text-[#1D4E35] rounded-lg p-3 mb-5 text-xs">
                  Are you sure you want to remove the wallet restriction for this customer?
                </div>
              )}

              {walletActionError && (
                <div className="flex items-start gap-2 bg-[#FBEAEA] text-[#B83232] rounded-lg p-3 mb-4 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {walletActionError}
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCloseWalletAction}
                  disabled={walletActionLoading}
                  className="flex-1 border border-[#E2E0D8] text-[#1A4331] rounded-lg py-3 text-sm font-medium hover:bg-[#F5F4EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={walletActionLoading}
                  className={`flex-1 rounded-lg py-3 text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-50 ${
                    selectedWalletAction.type === 'FREEZE'
                      ? 'bg-[#B83232] hover:bg-[#962626]'
                      : 'bg-[#1B4332] hover:bg-[#143326]'
                  }`}
                >
                  {walletActionLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Processing...
                    </>
                  ) : selectedWalletAction.type === 'FREEZE' ? (
                    <>
                      <Lock className="w-4 h-4" />
                      Confirm Freeze
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      Confirm Unfreeze
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================
          REVERSE TRANSACTION MODAL
      ======================================== */}

      {selectedReversePayment && (
        <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">

            <div className="flex items-center justify-between p-5 border-b border-[#E6E4DC]">
              <div>
                <h3 className="text-lg font-semibold text-[#1A4331]">
                  Reverse wallet transaction
                </h3>

                <p className="text-xs text-[#6B7267] mt-1">
                  This action will reverse the selected wallet transaction.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseReverse}
                disabled={reverseLoading}
                className="p-2 rounded-lg hover:bg-[#F5F4EE] disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReverseTransaction} className="p-5">

              <div className="bg-[#F5F4EE] rounded-xl p-4 mb-5">
                <p className="text-xs text-[#6B7267]">
                  Payment ID
                </p>

                <p className="text-xs font-semibold text-[#1A4331] mt-1 break-all">
                  {selectedReversePayment.id}
                </p>

                <p className="text-xs text-[#6B7267] mt-4">
                  Wallet Transaction ID
                </p>

                <p className="text-xs font-semibold text-[#1A4331] mt-1 break-all">
                  {selectedReversePayment.metadata?.walletTransactionId}
                </p>

                <div className="flex items-center justify-between mt-4">
                  <span className="text-xs text-[#6B7267]">
                    Transaction amount
                  </span>

                  <span className="text-sm font-semibold text-[#1A4331]">
                    {formatAmount(
                      selectedReversePayment.amount,
                      selectedReversePayment.currency
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-[#6B7267]">
                    Customer ID
                  </span>

                  <span className="text-xs font-semibold text-[#1A4331] max-w-[190px] truncate">
                    {selectedReversePayment.userId || '—'}
                  </span>
                </div>
              </div>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-[#1A4331] mb-2">
                  Reason for reversal *
                </label>

                <textarea
                  value={reverseReason}
                  onChange={(e) => setReverseReason(e.target.value)}
                  placeholder="Enter reason for reversing this transaction..."
                  rows="3"
                  maxLength={500}
                  required
                  className="w-full border border-[#E2E0D8] rounded-lg px-3 py-3 text-sm text-[#1A4331] outline-none focus:border-[#1B4332] resize-none"
                />

                <p className="text-[11px] text-[#8C9288] text-right mt-1">
                  {reverseReason.length}/500
                </p>
              </div>

              <div className="bg-[#FBF0D9] text-[#8E5810] rounded-lg p-3 mb-4 text-xs">
                Please verify the transaction details and reason carefully.
                This action may not be reversible.
              </div>

              {reverseError && (
                <div className="flex items-start gap-2 bg-[#FBEAEA] text-[#B83232] rounded-lg p-3 mb-4 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{reverseError}</span>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCloseReverse}
                  disabled={reverseLoading}
                  className="flex-1 border border-[#E2E0D8] text-[#1A4331] rounded-lg py-3 text-sm font-medium hover:bg-[#F5F4EE] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={reverseLoading || !reverseReason.trim()}
                  className="flex-1 bg-[#A86A14] hover:bg-[#8E5810] text-white rounded-lg py-3 text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {reverseLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Reversing...
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-4 h-4" />
                      Confirm Reverse
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletRefunds;
