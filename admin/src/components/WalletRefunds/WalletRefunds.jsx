
import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ListFilter,
  Download,
  RefreshCw,
  X,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
} from 'lucide-react';

import {
  getAdminPayments,
  refundPayment,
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
  const [payments, setPayments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState('');

  // Extract records from the API response.
  // Supports common ResponseUtil.paginated response structures.
  const extractPayments = (response) => {
    const payload = response?.data ?? response;

    if (Array.isArray(payload)) {
      return {
        records: payload,
        pagination: null,
      };
    }

    const records =
      (Array.isArray(payload?.data) && payload.data) ||
      (Array.isArray(payload?.payments) && payload.payments) ||
      (Array.isArray(payload?.items) && payload.items) ||
      (Array.isArray(payload?.results) && payload.results) ||
      (Array.isArray(payload?.data?.payments) && payload.data.payments) ||
      [];

    return {
      records,
      pagination:
        payload?.pagination ||
        payload?.meta?.pagination ||
        payload?.meta ||
        null,
    };
  };

  // Fetch admin payments.
  const fetchPayments = async (showRefresh = false) => {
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
        ...(activeTab !== 'ALL' && { status: activeTab }),
      });

      const result = extractPayments(response);

      setPayments(result.records);
      setPagination(result.pagination);
    } catch (err) {
      console.error('Failed to fetch payments:', err);

      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to load payment records.'
      );

      setPayments([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [page, activeTab]);

  // Format currency.
  const formatAmount = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  // Format date.
  const formatDate = (date) => {
    if (!date) return '—';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Payment status styling.
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-[#E5F2E8] text-[#1D4E35]';

      case 'REFUNDED':
        return 'bg-[#E5F2E8] text-[#1D4E35]';

      case 'PARTIALLY_REFUNDED':
        return 'bg-[#FBF0D9] text-[#A86A14]';

      case 'PENDING':
      case 'INITIATED':
        return 'bg-[#FBF0D9] text-[#A86A14]';

      case 'FAILED':
      case 'CANCELLED':
        return 'bg-[#FBEAEA] text-[#B83232]';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusLabel = (status) => {
    return (status || 'UNKNOWN').replaceAll('_', ' ');
  };

  // Search payments.
  const filteredPayments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return payments;

    return payments.filter((payment) => {
      const searchableValues = [
        payment.id,
        payment.userId,
        payment.order?.orderNumber,
        payment.order?.id,
        payment.orderId,
        payment.method,
        payment.status,
        payment.providerPaymentId,
      ];

      return searchableValues.some((value) =>
        String(value || '').toLowerCase().includes(query)
      );
    });
  }, [payments, searchQuery]);

  // Statistics based on the currently loaded records.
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

  // Open refund modal.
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

  // Submit refund.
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

      handleCloseRefund();
      await fetchPayments(true);
    } catch (err) {
      console.error('Refund failed:', err);

      setRefundError(
        err?.response?.data?.message ||
        err?.message ||
        'Refund could not be processed.'
      );
    } finally {
      setRefundLoading(false);
    }
  };

  // Export currently loaded payment records as CSV.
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
      payment.createdAt,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? '').replaceAll('"', '""')}"`;

    const csv = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `aarogita-payments-page-${page}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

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

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight text-left !mb-1 !text-[#1A4331]">
              Payments & refunds
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Monitor customer payments and process payment refunds.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchPayments(true)}
              disabled={refreshing}
              className="flex items-center gap-2 bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-sm font-medium px-4 py-2.5 rounded-lg disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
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

        {/* Statistics */}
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

        {/* Search */}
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

        {/* Tabs */}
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

        {/* Table heading */}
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

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 bg-[#FBEAEA] border border-[#F2CACA] text-[#B83232] rounded-lg p-3 mb-4 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1050px]">
              <thead>
                <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">
                  <th className="py-3.5 px-4">Payment ID</th>
                  <th className="py-3.5 px-4">Customer ID</th>
                  <th className="py-3.5 px-4">Order</th>
                  <th className="py-3.5 px-4">Method</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#1B4332]" />
                      <p className="text-xs text-[#6B7267] mt-2">
                        Loading payment records...
                      </p>
                    </td>
                  </tr>
                ) : filteredPayments.length > 0 ? (
                  filteredPayments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="hover:bg-[#FAF9F5] transition-colors"
                    >
                      <td className="py-4 px-4">
                        <div className="font-semibold text-xs text-[#1A4331]">
                          {payment.id}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="text-xs text-[#2D332C]">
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

                      <td className="py-4 px-4 text-right">
                        {payment.status === 'SUCCESS' ? (
                          <button
                            type="button"
                            onClick={() => handleOpenRefund(payment)}
                            className="text-xs font-semibold text-[#1A4331] hover:underline"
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
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="py-12 text-center text-xs text-[#6B7267]"
                    >
                      No matching payment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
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
                  (totalPages ? page >= totalPages : payments.length < PAGE_LIMIT)
                }
                className="p-2 border border-[#E2E0D8] rounded-lg disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Refund Modal */}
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
                  Maximum: {formatAmount(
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
    </div>
  );
};

export default WalletRefunds;
