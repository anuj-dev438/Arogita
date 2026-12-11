
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  ListFilter,
  X,
  RefreshCw,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

import api from "../../services/api";

const tabs = [
  { id: "all", label: "All tickets" },
  { id: "open", label: "Open" },
  { id: "under_review", label: "In review" },
  { id: "resolved", label: "Resolved" },
  { id: "closed", label: "Closed" },
];

const getStatusLabel = (status) => {
  const labels = {
    OPEN: "Open",
    UNDER_REVIEW: "In review",
    APPROVED: "Approved",
    RESOLVED: "Resolved",
    REJECTED: "Rejected",
    CLOSED: "Closed",
  };

  return labels[status] || status || "Unknown";
};

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case "OPEN":
      return "bg-[#FBEAEA] text-[#B83232]";
    case "UNDER_REVIEW":
      return "bg-[#F3F2EC] text-[#4E594C]";
    case "APPROVED":
      return "bg-blue-50 text-blue-700";
    case "RESOLVED":
      return "bg-[#E5F2E8] text-[#1D4E35]";
    case "REJECTED":
      return "bg-red-50 text-red-700";
    case "CLOSED":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getIssueLabel = (type) => {
  const labels = {
    SPOILED_PRODUCT: "Spoiled product",
    MISSING_ITEM: "Missing item",
    WRONG_ITEM: "Wrong item",
    LATE_DELIVERY: "Late delivery",
    PAYMENT_ISSUE: "Payment issue",
    OTHER: "Other",
  };

  return labels[type] || type || "General issue";
};

// Handles common ResponseUtil response structures.
const extractComplaints = (response) => {
  let payload = response?.data;

  if (payload?.data !== undefined) {
    payload = payload.data;
  }

  if (Array.isArray(payload)) {
    return payload;
  }

  return (
    payload?.complaints ||
    payload?.items ||
    payload?.results ||
    payload?.tickets ||
    []
  );
};

const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Something went wrong."
  );
};

const CustomersSupport = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Resolve form state
  const [resolutionType, setResolutionType] = useState("WALLET_CREDIT");
  const [resolutionAmount, setResolutionAmount] = useState("");
  const [resolutionNote, setResolutionNote] = useState("");

  const [showResolveForm, setShowResolveForm] = useState(false);

  // Fetch complaints from backend
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/complaints", {
        params: {
          page: 1,
          limit: 100,
        },
      });

      const records = extractComplaints(response);

      setComplaints(records);
    } catch (err) {
      console.error("Fetch complaints error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Convert backend complaint into display values
  const getCustomerName = (ticket) => {
    return (
      ticket.customer?.name ||
      ticket.customer?.fullName ||
      ticket.customer?.firstName ||
      ticket.customerName ||
      "Unknown customer"
    );
  };

  const getOrderNumber = (ticket) => {
    return (
      ticket.order?.orderNumber ||
      ticket.order?.orderCode ||
      ticket.order?.id ||
      ticket.orderId ||
      "No linked order"
    );
  };

  const getUpdatedDate = (ticket) => {
    const date = ticket.updatedAt || ticket.createdAt;

    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Search and tab filtering
  const filteredTickets = useMemo(() => {
    return complaints.filter((ticket) => {
      const search = searchQuery.toLowerCase();

      const matchesSearch = [
        ticket.id,
        ticket.subject,
        ticket.description,
        getCustomerName(ticket),
        getIssueLabel(ticket.type),
        getOrderNumber(ticket),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));

      if (!matchesSearch) return false;

      if (activeTab === "open") {
        return ticket.status === "OPEN";
      }

      if (activeTab === "under_review") {
        return ticket.status === "UNDER_REVIEW";
      }

      if (activeTab === "resolved") {
        return ticket.status === "RESOLVED";
      }

      if (activeTab === "closed") {
        return ticket.status === "CLOSED";
      }

      return true;
    });
  }, [complaints, searchQuery, activeTab]);

  // Dynamic statistics
  const supportStats = [
    {
      id: 1,
      label: "Total complaints",
      count: complaints.length,
    },
    {
      id: 2,
      label: "Open complaints",
      count: complaints.filter((t) => t.status === "OPEN").length,
    },
    {
      id: 3,
      label: "Resolved complaints",
      count: complaints.filter((t) => t.status === "RESOLVED").length,
    },
  ];

  // Select all
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(filteredTickets.map((ticket) => ticket.id));
    } else {
      setSelectedIds([]);
    }
  };

  // Select individual complaint
  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // Update complaint status
  const handleUpdateStatus = async (id, status) => {
    try {
      setActionLoading(true);
      setNotice("");

      await api.patch(`/admin/complaints/${id}/status`, {
        status,
      });

      setNotice("Complaint status updated successfully.");

      await fetchComplaints();

      const updated = await api.get(`/complaints/${id}`);
      let data = updated.data?.data ?? updated.data;

      setSelectedTicket(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Resolve complaint
  const handleResolveComplaint = async (e) => {
    e.preventDefault();

    if (!selectedTicket) return;

    if (!resolutionNote.trim()) {
      setError("Please enter a resolution note.");
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      const payload = {
        resolutionType,
        resolutionNote: resolutionNote.trim(),
      };

      if (resolutionAmount !== "") {
        payload.resolutionAmount = Number(resolutionAmount);
      }

      await api.post(
        `/admin/complaints/${selectedTicket.id}/resolve`,
        payload
      );

      setNotice("Complaint resolved successfully.");
      setShowResolveForm(false);
      setResolutionAmount("");
      setResolutionNote("");

      await fetchComplaints();

      setSelectedTicket(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Close resolved complaint
  const handleCloseComplaint = async (id) => {
    try {
      setActionLoading(true);
      setError("");

      await api.post(`/admin/complaints/${id}/close`);

      setNotice("Complaint closed successfully.");

      await fetchComplaints();
      setSelectedTicket(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Open complaint details
  const handleOpenTicket = async (id) => {
    try {
      setActionLoading(true);
      setError("");

      const response = await api.get(`/complaints/${id}`);

      const ticket = response.data?.data ?? response.data;

      setSelectedTicket(ticket);
      setShowResolveForm(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7 text-left">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight !mb-1 !text-[#1A4331]">
              Customers & support
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Find customer accounts and resolve delivery or product issues.
            </p>
          </div>

          <button
            onClick={fetchComplaints}
            disabled={loading}
            className="self-start sm:self-auto flex items-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Notice */}
        {notice && (
          <div className="mb-4 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-800 flex justify-between">
            {notice}
            <button onClick={() => setNotice("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 flex justify-between">
            {error}
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {supportStats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="text-3xl font-semibold text-[#1A4331] mb-1">
                {loading ? "..." : stat.count}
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
              placeholder="Search complaint or customer"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm text-[#1A4331] placeholder-[#8C9288] focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            title="Filter"
            className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] p-2.5 rounded-lg"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-[#1B4332] text-white"
                    : "bg-white border border-[#E2E0D8] text-[#1A4331] hover:bg-[#F5F4EE]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Queue */}
        <h2 className="text-lg font-medium text-left !text-[#1A4331] mb-3">
          Support queue
        </h2>

        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">
                  <th className="py-3.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={
                        filteredTickets.length > 0 &&
                        filteredTickets.every((t) =>
                          selectedIds.includes(t.id)
                        )
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 accent-[#1B4332]"
                    />
                  </th>

                  <th className="py-3.5 px-4">Ticket / Customer</th>
                  <th className="py-3.5 px-4">Issue</th>
                  <th className="py-3.5 px-4">Linked order</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 pr-5 pl-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-10 text-center text-sm text-gray-500">
                      Loading complaints...
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-[#FAF9F5] transition-colors"
                    >
                      <td className="py-4 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(ticket.id)}
                          onChange={() => handleSelectRow(ticket.id)}
                          className="w-4 h-4 accent-[#1B4332]"
                        />
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-semibold text-[#1A4331] text-xs">
                          {ticket.id?.slice(0, 8) || "-"}
                        </div>

                        <div className="text-xs text-[#6B7267] mt-0.5">
                          {getCustomerName(ticket)}
                        </div>
                      </td>

                      <td className="py-4 px-4 text-xs text-[#2D332C]">
                        {getIssueLabel(ticket.type)}
                      </td>

                      <td className="py-4 px-4 text-xs font-medium text-[#2D332C]">
                        {getOrderNumber(ticket)}
                      </td>

                      <td className="py-4 px-4 text-xs text-[#2D332C]">
                        {getUpdatedDate(ticket)}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(ticket.status)}`}
                        >
                          {getStatusLabel(ticket.status)}
                        </span>
                      </td>

                      <td className="py-4 pr-5 pl-4 text-right">
                        <button
                          onClick={() => handleOpenTicket(ticket.id)}
                          className="text-xs font-semibold text-[#1A4331] hover:underline"
                        >
                          Open ticket
                        </button>
                      </td>
                    </tr>
                  ))
                )}

                {!loading && filteredTickets.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="py-8 text-center text-xs text-[#6B7267]"
                    >
                      No matching complaints found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-[#EFECE4] bg-white text-xs text-[#6B7267]">
            Showing {filteredTickets.length} records
          </div>
        </div>
      </div>

      {/* Complaint details modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">

            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-semibold text-[#1A4331]">
                  Complaint details
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  ID: {selectedTicket.id}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedTicket(null);
                  setShowResolveForm(false);
                }}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-4">

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Current status</span>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeStyle(selectedTicket.status)}`}
                >
                  {getStatusLabel(selectedTicket.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500">Customer</p>
                  <p className="text-sm font-medium mt-1">
                    {getCustomerName(selectedTicket)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Linked order</p>
                  <p className="text-sm font-medium mt-1">
                    {getOrderNumber(selectedTicket)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Issue type</p>
                  <p className="text-sm font-medium mt-1">
                    {getIssueLabel(selectedTicket.type)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Created</p>
                  <p className="text-sm font-medium mt-1">
                    {getUpdatedDate(selectedTicket)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-gray-500">Subject</p>
                <p className="text-sm font-semibold mt-1">
                  {selectedTicket.subject || "No subject"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Description</p>
                <p className="text-sm mt-1 text-gray-700 whitespace-pre-wrap">
                  {selectedTicket.description || "No description provided."}
                </p>
              </div>

              {selectedTicket.evidenceImageUrls?.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2">
                    Evidence images
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {selectedTicket.evidenceImageUrls.map((url, index) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={url}
                          alt={`Evidence ${index + 1}`}
                          className="w-24 h-24 object-cover rounded-lg border"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t pt-4">
                <h3 className="font-semibold text-sm mb-3">
                  Complaint actions
                </h3>

                <div className="flex flex-wrap gap-2">

                  {selectedTicket.status === "OPEN" && (
                    <button
                      disabled={actionLoading}
                      onClick={() =>
                        handleUpdateStatus(
                          selectedTicket.id,
                          "UNDER_REVIEW"
                        )
                      }
                      className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50"
                    >
                      <Clock size={14} className="inline mr-1" />
                      Mark in review
                    </button>
                  )}

                  {!["RESOLVED", "CLOSED", "REJECTED"].includes(
                    selectedTicket.status
                  ) && (
                    <button
                      disabled={actionLoading}
                      onClick={() => setShowResolveForm(true)}
                      className="bg-[#1B4332] text-white px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50"
                    >
                      <CheckCircle size={14} className="inline mr-1" />
                      Resolve complaint
                    </button>
                  )}

                  {selectedTicket.status === "RESOLVED" && (
                    <button
                      disabled={actionLoading}
                      onClick={() =>
                        handleCloseComplaint(selectedTicket.id)
                      }
                      className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-xs font-medium disabled:opacity-50"
                    >
                      Close complaint
                    </button>
                  )}
                </div>
              </div>

              {/* Resolve form */}
              {showResolveForm && (
                <form
                  onSubmit={handleResolveComplaint}
                  className="border border-[#E6E4DC] rounded-xl p-4 space-y-3"
                >
                  <h3 className="font-semibold text-sm">
                    Resolve complaint
                  </h3>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Resolution type
                    </label>

                    <select
                      value={resolutionType}
                      onChange={(e) => setResolutionType(e.target.value)}
                      className="w-full border rounded-lg p-2 text-sm"
                    >
                      <option value="WALLET_CREDIT">
                        Wallet credit
                      </option>

                      <option value="SUBSCRIPTION_EXTENSION">
                        Subscription extension
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Amount / days (optional)
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      value={resolutionAmount}
                      onChange={(e) => setResolutionAmount(e.target.value)}
                      placeholder={
                        resolutionType === "WALLET_CREDIT"
                          ? "Credit amount in rupees"
                          : "Number of days"
                      }
                      className="w-full border rounded-lg p-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Resolution note
                    </label>

                    <textarea
                      required
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      placeholder="Explain how this complaint was resolved..."
                      rows={3}
                      className="w-full border rounded-lg p-2 text-sm resize-none"
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowResolveForm(false)}
                      className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="px-4 py-2 rounded-lg bg-[#1B4332] text-white text-xs disabled:opacity-50"
                    >
                      {actionLoading ? "Processing..." : "Confirm resolution"}
                    </button>
                  </div>
                </form>
              )}

              {actionLoading && (
                <p className="text-xs text-gray-500">
                  Please wait, processing request...
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersSupport;
