
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search, Plus, Bike, Users, UserCheck, UserX,
  Pencil, Eye, Wallet, IndianRupee, X, RefreshCw,
  CheckCircle, Clock, AlertCircle, ArrowLeft, Filter
} from "lucide-react";

import {
  getDeliveryPartners,
  getDeliveryPartnerById,
  createDeliveryPartner,
  updateDeliveryPartner,
  updateDeliveryPartnerStatus,
  getPartnerEarnings,
  createPartnerPayout,
  getPartnerPayouts,
} from "../../services/deliveryPartnerService";

// Extract different common API response structures
const extractData = (response) => {
  let data = response?.data ?? response;
  if (data?.data !== undefined) data = data.data;
  return data;
};

const extractList = (response, keys = []) => {
  const data = extractData(response);

  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getPartnerName = (partner) =>
  partner?.name ||
  partner?.user?.name ||
  partner?.fullName ||
  "-";

const getPartnerEmail = (partner) =>
  partner?.email || partner?.user?.email || "-";

const getPartnerPhone = (partner) =>
  partner?.phone ||
  partner?.phoneNumber ||
  partner?.user?.phone ||
  "-";

const getPartnerStatus = (partner) =>
  String(partner?.status || "INACTIVE").toUpperCase();

const getPartnerId = (partner) => partner?.id;

const inputClass =
  "w-full px-3.5 py-2.5 rounded-lg border border-[#E4E1D8] bg-white text-sm text-[#1B4332] outline-none focus:border-[#1B4332]";

const labelClass =
  "block text-xs font-semibold text-[#566157] mb-1.5";

const DeliveryPartners = () => {
  const [partners, setPartners] = useState([]);
  const [payouts, setPayouts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");

  const [modal, setModal] = useState("");
  const [selectedPartner, setSelectedPartner] = useState(null);

  const [saving, setSaving] = useState(false);

  const [partnerForm, setPartnerForm] = useState({
    name: "",
    email: "",
    phone: "",
    vehicleNumber: "",
    zone: "",
  });

  const [payoutForm, setPayoutForm] = useState({
    partnerId: "",
    amount: "",
    notes: "",
  });

  const [earnings, setEarnings] = useState(null);
  const [partnerDetails, setPartnerDetails] = useState(null);

  // =====================================
  // FETCH DELIVERY PARTNERS
  // =====================================

  const fetchPartners = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDeliveryPartners({
        limit: 100,
      });

      const list = extractList(response, [
        "partners",
        "deliveryPartners",
        "items",
        "results",
      ]);

      setPartners(list);
    } catch (err) {
      console.error("Delivery partners error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        err.message ||
        "Unable to load delivery partners."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // =====================================
  // FETCH PAYOUTS
  // =====================================

  const fetchPayouts = useCallback(async () => {
    try {
      const response = await getPartnerPayouts({
        limit: 100,
      });

      setPayouts(
        extractList(response, [
          "payouts",
          "items",
          "results",
        ])
      );
    } catch (err) {
      console.error("Payout loading error:", err);
    }
  }, []);

  useEffect(() => {
    fetchPartners();
    fetchPayouts();
  }, [fetchPartners, fetchPayouts]);

  // =====================================
  // STATISTICS
  // =====================================

  const stats = useMemo(() => {
    const active = partners.filter((p) =>
      ["ACTIVE", "AVAILABLE", "ON_DUTY"].includes(
        getPartnerStatus(p)
      )
    ).length;

    return [
      {
        title: "Total Partners",
        value: partners.length,
        icon: Users,
      },
      {
        title: "Active Partners",
        value: active,
        icon: UserCheck,
      },
      {
        title: "Inactive Partners",
        value: partners.length - active,
        icon: UserX,
      },
      {
        title: "Total Payouts",
        value: payouts.length,
        icon: Wallet,
      },
    ];
  }, [partners, payouts]);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredPartners = useMemo(() => {
    const query = search.trim().toLowerCase();

    return partners.filter((partner) => {
      const name = getPartnerName(partner).toLowerCase();
      const email = getPartnerEmail(partner).toLowerCase();
      const phone = String(getPartnerPhone(partner)).toLowerCase();

      const matchesSearch =
        name.includes(query) ||
        email.includes(query) ||
        phone.includes(query);

      const status = getPartnerStatus(partner);

      const matchesTab =
        activeTab === "ALL" ||
        (activeTab === "ACTIVE" &&
          ["ACTIVE", "AVAILABLE", "ON_DUTY"].includes(status)) ||
        (activeTab === "INACTIVE" &&
          !["ACTIVE", "AVAILABLE", "ON_DUTY"].includes(status));

      return matchesSearch && matchesTab;
    });
  }, [partners, search, activeTab]);

  // =====================================
  // OPEN ADD PARTNER MODAL
  // =====================================

  const openAddModal = () => {
    setPartnerForm({
      name: "",
      email: "",
      phone: "",
      vehicleNumber: "",
      zone: "",
    });

    setSelectedPartner(null);
    setModal("add");
  };

  // =====================================
  // OPEN EDIT MODAL
  // =====================================

  const openEditModal = (partner) => {
    setSelectedPartner(partner);

    setPartnerForm({
      name: getPartnerName(partner) === "-"
        ? ""
        : getPartnerName(partner),

      email: getPartnerEmail(partner) === "-"
        ? ""
        : getPartnerEmail(partner),

      phone: getPartnerPhone(partner) === "-"
        ? ""
        : getPartnerPhone(partner),

      vehicleNumber: partner.vehicleNumber || "",
      zone: partner.zone || partner.deliveryZone || "",
    });

    setModal("edit");
  };

  // =====================================
  // ADD / UPDATE PARTNER
  // =====================================

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (modal === "add") {
        await createDeliveryPartner(partnerForm);
        setSuccess("Delivery partner created successfully.");
      } else {
        await updateDeliveryPartner(
          getPartnerId(selectedPartner),
          partnerForm
        );
        setSuccess("Delivery partner updated successfully.");
      }

      setModal("");
      await fetchPartners();
    } catch (err) {
      console.error("Partner save error:", err);

      setError(
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        "Unable to save delivery partner."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // UPDATE PARTNER STATUS
  // =====================================

  const handleStatusChange = async (partner) => {
    const id = getPartnerId(partner);

    if (!id) return;

    const currentStatus = getPartnerStatus(partner);

    const newStatus =
      ["ACTIVE", "AVAILABLE", "ON_DUTY"].includes(currentStatus)
        ? "INACTIVE"
        : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to change ${getPartnerName(partner)} status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await updateDeliveryPartnerStatus(id, {
        status: newStatus,
      });

      setSuccess("Partner status updated successfully.");
      await fetchPartners();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        "Unable to update partner status."
      );
    }
  };

  // =====================================
  // VIEW PARTNER DETAILS
  // =====================================

  const handleViewDetails = async (partner) => {
    try {
      setSaving(true);
      setSelectedPartner(partner);
      setPartnerDetails(null);
      setModal("details");

      const response = await getDeliveryPartnerById(
        getPartnerId(partner)
      );

      setPartnerDetails(extractData(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load partner details."
      );
      setModal("");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // PARTNER EARNINGS
  // =====================================

  const handleEarnings = async (partner) => {
    try {
      setSaving(true);
      setSelectedPartner(partner);
      setEarnings(null);
      setModal("earnings");

      const response = await getPartnerEarnings(
        getPartnerId(partner)
      );

      setEarnings(extractData(response));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load partner earnings."
      );
      setModal("");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // CREATE PAYOUT
  // =====================================

  const openPayoutModal = (partner = null) => {
    setPayoutForm({
      partnerId: partner ? String(getPartnerId(partner)) : "",
      amount: "",
      notes: "",
    });

    setSelectedPartner(partner);
    setModal("payout");
  };

  const handlePayoutSubmit = async (e) => {
    e.preventDefault();

    if (!payoutForm.partnerId || !payoutForm.amount) {
      setError("Please select partner and enter payout amount.");
      return;
    }

    if (Number(payoutForm.amount) <= 0) {
      setError("Payout amount must be greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await createPartnerPayout({
        partnerId: payoutForm.partnerId,
        amount: Number(payoutForm.amount),
        notes: payoutForm.notes,
      });

      setSuccess("Payout created successfully.");
      setModal("");

      await Promise.all([
        fetchPartners(),
        fetchPayouts(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error?.message ||
        "Unable to create payout."
      );
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    if (saving) return;

    setModal("");
    setSelectedPartner(null);
    setPartnerDetails(null);
    setEarnings(null);
  };

  // =====================================
  // STATUS BADGE
  // =====================================

  const statusBadge = (status) => {
    const active = [
      "ACTIVE",
      "AVAILABLE",
      "ON_DUTY",
    ].includes(getPartnerStatus({ status }));

    return active
      ? "bg-[#E5F2E8] text-[#1B633B]"
      : "bg-[#FBEAEA] text-[#B83232]";
  };

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#FCFBF7] p-2 sm:p-4 text-[#1B4332]">

      <div className="max-w-7xl mx-auto">

        {/* HEADER */}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

          <div>
            <button
              onClick={() => window.history.back()}
              className="flex items-center gap-2 text-xs text-[#6B7267] mb-3 hover:text-[#1B4332]"
            >
              <ArrowLeft size={15} />
              Back
            </button>

            <h1 className="!text-3xl font-semibold !text-[#1A4331] text-left tracking-tight">
              Delivery Partners
            </h1>

            <p className="text-sm text-[#777D72] mt-1">
              Manage your delivery team, earnings and payouts.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            <button
              onClick={() => {
                fetchPartners();
                fetchPayouts();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E4E1D8] rounded-lg bg-white text-sm hover:bg-[#F5F4EE]"
            >
              <RefreshCw size={15} />
              Refresh
            </button>

            <button
              onClick={() => openPayoutModal()}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1B4332] rounded-lg text-[#1B4332] text-sm hover:bg-[#EAF1EB]"
            >
              <Wallet size={16} />
              Create Payout
            </button>

            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1B4332] hover:bg-[#143326] text-white rounded-lg text-sm font-medium"
            >
              <Plus size={17} />
              Add Partner
            </button>

          </div>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="flex items-start gap-2 p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle size={17} className="shrink-0 mt-0.5" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center justify-between gap-2 p-3 mb-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
            <span className="flex items-center gap-2">
              <CheckCircle size={17} />
              {success}
            </span>
            <button onClick={() => setSuccess("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-7">

          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                key={index}
                className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs text-[#70766D] font-medium">
                    {stat.title}
                  </p>

                  <div className="p-2 rounded-lg bg-[#EDF3ED]">
                    <Icon size={18} className="text-[#1B4332]" />
                  </div>
                </div>

                <h2 className="text-3xl font-semibold">
                  {stat.value}
                </h2>
              </div>
            );
          })}

        </div>

        {/* PARTNER DIRECTORY */}

        <div className="bg-white border border-[#E6E4DC] rounded-xl shadow-sm overflow-hidden">

          <div className="p-5 border-b border-[#E6E4DC]">

            <div className="flex flex-col sm:flex-row justify-between gap-4">

              <div>
                <h2 className="text-lg !text-[#1A4331] text-left font-semibold">
                  Partner Directory
                </h2>
                <p className="text-xs text-[#777D72] mt-1">
                  View and manage all registered delivery partners.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8C9288]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email or phone..."
                  className={`${inputClass} pl-9`}
                />
              </div>

            </div>

            {/* FILTER TABS */}

            <div className="flex flex-wrap gap-2 mt-5">

              {[
                { id: "ALL", label: "All Partners" },
                { id: "ACTIVE", label: "Active" },
                { id: "INACTIVE", label: "Inactive" },
              ].map((tab) => (

                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium transition ${
                    activeTab === tab.id
                      ? "bg-[#1B4332] text-white"
                      : "bg-[#F5F4EE] text-[#526052] hover:bg-[#EAE9E1]"
                  }`}
                >
                  {tab.label}
                </button>

              ))}

            </div>

          </div>

          {/* TABLE */}

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="bg-[#F5F4EE] text-[#626A60] text-xs border-b border-[#E6E4DC]">
                  <th className="px-5 py-4">Partner</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Vehicle</th>
                  <th className="px-5 py-4">Zone</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">

                {loading ? (

                  <tr>
                    <td colSpan="6" className="py-14 text-center">
                      <RefreshCw className="animate-spin mx-auto mb-2" size={22} />
                      <p className="text-xs !text-[#777D72]">
                        Loading delivery partners...
                      </p>
                    </td>
                  </tr>

                ) : filteredPartners.length === 0 ? (

                  <tr>
                    <td colSpan="6" className="py-14 text-center">
                      <Bike size={30} className="mx-auto mb-3 !text-[#A0A69C]" />
                      <p className="font-medium text-sm">
                        No delivery partners found
                      </p>
                      <p className="text-xs text-[#777D72] mt-1">
                        Add a new partner or change your search.
                      </p>
                    </td>
                  </tr>

                ) : (

                  filteredPartners.map((partner) => (

                    <tr
                      key={getPartnerId(partner)}
                      className="hover:bg-[#FAF9F5] transition-colors"
                    >

                      <td className="px-5 py-4 min-w-[210px]">
                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 rounded-full bg-[#EAF1EB] flex items-center justify-center shrink-0">
                            <Bike size={19} />
                          </div>

                          <div>
                            <p className="font-semibold text-xs">
                              {getPartnerName(partner)}
                            </p>
                            <p className="text-xs text-[#777D72] mt-1">
                              {getPartnerEmail(partner)}
                            </p>
                          </div>

                        </div>
                      </td>

                      <td className="px-5 py-4 text-xs whitespace-nowrap">
                        {getPartnerPhone(partner)}
                      </td>

                      <td className="px-5 py-4 text-xs">
                        {partner.vehicleNumber || "-"}
                      </td>

                      <td className="px-5 py-4 text-xs">
                        {partner.zone || partner.deliveryZone || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${statusBadge(partner.status)}`}>
                          {getPartnerStatus(partner)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">

                          <button
                            title="View Details"
                            onClick={() => handleViewDetails(partner)}
                            className="p-2 rounded-lg text-[#1B4332] hover:bg-[#EAF1EB]"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            title="Edit Partner"
                            onClick={() => openEditModal(partner)}
                            className="p-2 rounded-lg text-[#1B4332] hover:bg-[#EAF1EB]"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="View Earnings"
                            onClick={() => handleEarnings(partner)}
                            className="p-2 rounded-lg text-[#1B4332] hover:bg-[#EAF1EB]"
                          >
                            <IndianRupee size={16} />
                          </button>

                          <button
                            title="Create Payout"
                            onClick={() => openPayoutModal(partner)}
                            className="p-2 rounded-lg text-[#1B4332] hover:bg-[#EAF1EB]"
                          >
                            <Wallet size={16} />
                          </button>

                          <button
                            title="Change Status"
                            onClick={() => handleStatusChange(partner)}
                            className="p-2 rounded-lg text-[#1B4332] hover:bg-[#EAF1EB]"
                          >
                            <RefreshCw size={16} />
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))

                )}

              </tbody>
            </table>

          </div>

          <div className="px-5 py-4 border-t border-[#E6E4DC] text-xs !text-[#777D72]">
            Showing {filteredPartners.length} of {partners.length} partners
          </div>

        </div>

        {/* PAYOUT HISTORY */}

        <div className="mt-7 bg-white border border-[#E6E4DC] rounded-xl shadow-sm overflow-hidden">

          <div className="p-5 border-b border-[#E6E4DC] flex items-center justify-between">
            <div>
              <h2 className="text-lg text-left font-semibold !text-[#1A4331]">Payout History</h2>
              <p className="text-xs text-[#777D72] mt-1">
                Recent delivery partner payouts.
              </p>
            </div>

            <Wallet size={21} />
          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="bg-[#F5F4EE] text-xs text-[#626A60]">
                  <th className="px-5 py-3">Partner</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4]">

                {payouts.length === 0 ? (

                  <tr>
                    <td colSpan="4" className="py-8 text-center text-xs text-[#777D72]">
                      No payout records found.
                    </td>
                  </tr>

                ) : (

                  payouts.map((payout, index) => {

                    const payoutStatus = String(
                      payout.status || "PENDING"
                    ).toUpperCase();

                    return (
                      <tr key={payout.id || index} className="text-xs">

                        <td className="px-5 py-4 font-medium">
                          {payout.partner?.name ||
                            payout.partnerName ||
                            payout.deliveryPartner?.name ||
                            payout.partnerId ||
                            "-"}
                        </td>

                        <td className="px-5 py-4 font-semibold">
                          {money(payout.amount)}
                        </td>

                        <td className="px-5 py-4">
                          <span className={`px-2.5 py-1 rounded-full ${
                            payoutStatus === "PAID" || payoutStatus === "COMPLETED"
                              ? "bg-[#E5F2E8] text-[#1B633B]"
                              : "bg-[#FFF3D9] text-[#93651C]"
                          }`}>
                            {payoutStatus}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-[#777D72]">
                          {payout.createdAt
                            ? new Date(payout.createdAt).toLocaleDateString("en-IN")
                            : "-"}
                        </td>

                      </tr>
                    );
                  })

                )}

              </tbody>
            </table>

          </div>

        </div>

      </div>

      {/* =====================================
          MODALS
      ===================================== */}

      {modal && (

        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >

          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

            {/* MODAL HEADER */}

            <div className="flex items-center justify-between px-6 py-5 border-b border-[#EAE7DF]">

              <div>
                <h2 className="font-semibold text-lg !text-[#1B4332]">
                  {modal === "add" && "Add Delivery Partner"}
                  {modal === "edit" && "Edit Delivery Partner"}
                  {modal === "details" && "Partner Details"}
                  {modal === "earnings" && "Partner Earnings"}
                  {modal === "payout" && "Create Partner Payout"}
                </h2>

                <p className="text-xs text-left !text-[#777D72] mt-1">
                  {modal === "add" && "Register a new delivery partner."}
                  {modal === "edit" && "Update partner information."}
                  {modal === "details" && "Partner profile information."}
                  {modal === "earnings" && "Earnings information."}
                  {modal === "payout" && "Create a payout transaction."}
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="p-2 rounded-lg hover:bg-[#F5F4EE]"
              >
                <X size={19} />
              </button>

            </div>

            <div className="p-6">

              {/* ADD / EDIT FORM */}

              {(modal === "add" || modal === "edit") && (

                <form onSubmit={handlePartnerSubmit} className="space-y-4 text-left">

                  <div>
                    <label className={labelClass}>Full Name *</label>
                    <input
                      className={inputClass}
                      required
                      value={partnerForm.name}
                      onChange={(e) => setPartnerForm({
                        ...partnerForm,
                        name: e.target.value,
                      })}
                      placeholder="Enter partner name"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Email *</label>
                    <input
                      type="email"
                      className={inputClass}
                      required
                      value={partnerForm.email}
                      onChange={(e) => setPartnerForm({
                        ...partnerForm,
                        email: e.target.value,
                      })}
                      placeholder="partner@example.com"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Phone Number *</label>
                    <input
                      type="tel"
                      className={inputClass}
                      required
                      value={partnerForm.phone}
                      onChange={(e) => setPartnerForm({
                        ...partnerForm,
                        phone: e.target.value,
                      })}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Vehicle Number</label>
                    <input
                      className={inputClass}
                      value={partnerForm.vehicleNumber}
                      onChange={(e) => setPartnerForm({
                        ...partnerForm,
                        vehicleNumber: e.target.value,
                      })}
                      placeholder="UP93 AB 1234"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Delivery Zone</label>
                    <input
                      className={inputClass}
                      value={partnerForm.zone}
                      onChange={(e) => setPartnerForm({
                        ...partnerForm,
                        zone: e.target.value,
                      })}
                      placeholder="Enter delivery zone"
                    />
                  </div>

                  <div className="flex gap-3 pt-3">

                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="flex-1 border border-[#E4E1D8] rounded-lg py-3 text-sm"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 bg-[#1B4332] text-white rounded-lg py-3 text-sm font-medium disabled:opacity-60"
                    >
                      {saving
                        ? "Saving..."
                        : modal === "add"
                          ? "Create Partner"
                          : "Save Changes"}
                    </button>

                  </div>

                </form>

              )}

              {/* PARTNER DETAILS */}

              {modal === "details" && (

                saving ? (
                  <p className="py-8 text-center text-sm text-[#777D72]">
                    Loading partner details...
                  </p>
                ) : partnerDetails ? (

                  <div className="space-y-4">

                    {[
                      ["Name", getPartnerName(partnerDetails)],
                      ["Email", getPartnerEmail(partnerDetails)],
                      ["Phone", getPartnerPhone(partnerDetails)],
                      ["Vehicle", partnerDetails.vehicleNumber],
                      ["Zone", partnerDetails.zone || partnerDetails.deliveryZone],
                      ["Status", getPartnerStatus(partnerDetails)],
                      ["Partner ID", getPartnerId(partnerDetails)],
                    ].map(([label, value]) => (

                      <div
                        key={label}
                        className="flex justify-between gap-4 border-b border-[#EFECE4] pb-3"
                      >
                        <span className="text-xs text-[#777D72]">
                          {label}
                        </span>

                        <span className="text-xs font-semibold text-right break-all">
                          {value || "-"}
                        </span>
                      </div>

                    ))}

                  </div>

                ) : (
                  <p className="text-center py-8 text-sm !text-[#777D72]">
                    No partner details available.
                  </p>
                )

              )}

              {/* EARNINGS */}

              {modal === "earnings" && (

                saving ? (
                  <p className="py-8 text-center text-sm text-[#777D72]">
                    Loading earnings...
                  </p>
                ) : earnings ? (

                  <div className="space-y-4">

                    <div className="bg-[#EAF1EB] rounded-xl p-5">
                      <p className="text-xs text-[#5E6D60]">
                        Total Earnings
                      </p>

                      <h2 className="text-3xl font-bold mt-2">
                        {money(
                          earnings.totalEarnings ??
                          earnings.total ??
                          earnings.earnings
                        )}
                      </h2>
                    </div>

                    {Object.entries(earnings).map(([key, value]) => {

                      if (
                        value === null ||
                        typeof value === "object"
                      ) return null;

                      if (
                        ["totalEarnings", "total", "earnings"].includes(key)
                      ) return null;

                      return (
                        <div
                          key={key}
                          className="flex justify-between gap-4 border-b border-[#EFECE4] pb-3"
                        >
                          <span className="text-xs text-[#777D72]">
                            {key.replace(/([A-Z])/g, " $1")}
                          </span>

                          <span className="text-xs font-semibold">
                            {typeof value === "number"
                              ? money(value)
                              : String(value)}
                          </span>
                        </div>
                      );
                    })}

                  </div>

                ) : (
                  <p className="text-center py-8 text-sm text-[#777D72]">
                    No earnings data available.
                  </p>
                )

              )}

              {/* CREATE PAYOUT */}

              {modal === "payout" && (

                <form onSubmit={handlePayoutSubmit} className="space-y-4">

                  <div>
                    <label className={labelClass}>
                      Select Delivery Partner *
                    </label>

                    <select
                      required
                      className={inputClass}
                      value={payoutForm.partnerId}
                      onChange={(e) => setPayoutForm({
                        ...payoutForm,
                        partnerId: e.target.value,
                      })}
                    >
                      <option value="">Select partner</option>

                      {partners.map((partner) => (

                        <option
                          key={getPartnerId(partner)}
                          value={getPartnerId(partner)}
                        >
                          {getPartnerName(partner)} - {getPartnerPhone(partner)}
                        </option>

                      ))}

                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Payout Amount (₹) *
                    </label>

                    <input
                      type="number"
                      required
                      min="0.01"
                      step="0.01"
                      className={inputClass}
                      value={payoutForm.amount}
                      onChange={(e) => setPayoutForm({
                        ...payoutForm,
                        amount: e.target.value,
                      })}
                      placeholder="Enter payout amount"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Notes
                    </label>

                    <textarea
                      rows="3"
                      className={inputClass}
                      value={payoutForm.notes}
                      onChange={(e) => setPayoutForm({
                        ...payoutForm,
                        notes: e.target.value,
                      })}
                      placeholder="Payout remarks..."
                    />
                  </div>

                  <div className="flex gap-3 pt-3">

                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={saving}
                      className="flex-1 border border-[#E4E1D8] rounded-lg py-3 text-sm"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 bg-[#1B4332] text-white rounded-lg py-3 text-sm font-medium disabled:opacity-60"
                    >
                      {saving ? "Processing..." : "Create Payout"}
                    </button>

                  </div>

                </form>

              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
};

export default DeliveryPartners;
