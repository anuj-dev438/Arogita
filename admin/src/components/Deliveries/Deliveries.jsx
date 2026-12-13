
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ListFilter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  RefreshCw,
  Truck,
  Eye,
} from "lucide-react";

import {
  getAdminDeliveryJobs,
  assignDeliveryJob,
  autoAssignDeliveryJobs,
} from "../../services/deliveryService";

// Extract records from common API response wrappers
const extractJobs = (response) => {
  const payload = response?.data ?? response;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;

  return [];
};

const getJobStatus = (status = "") => {
  const value = String(status).toUpperCase();

  if (value.includes("DELIVERED")) return "Delivered";
  if (value.includes("FAIL") || value.includes("MISSED")) return "Missed";
  if (value.includes("ROUTE") || value.includes("PICKED")) return "On route";

  if (
    value.includes("UNASSIGNED") ||
    value.includes("READY_FOR_DISPATCH") ||
    value.includes("PENDING")
  ) {
    return "Unassigned";
  }

  if (value.includes("ASSIGNED")) return "Assigned";

  return status || "Unknown";
};

const getJobId = (job) => job?.id || job?._id;

const getOrderId = (job) =>
  job?.orderId || job?.order?.id || job?.order?._id;

const getCustomerName = (job) =>
  job?.customer?.name ||
  job?.order?.customer?.name ||
  job?.order?.user?.name ||
  job?.customerName ||
  "Customer";

const getPartnerName = (job) =>
  job?.deliveryPartner?.name ||
  job?.partner?.name ||
  job?.partnerName ||
  "Unassigned";

const getArea = (job) =>
  job?.zone ||
  job?.area ||
  job?.address?.area ||
  job?.order?.deliveryAddress?.area ||
  job?.order?.address?.area ||
  "N/A";

const getTimeSlot = (job) =>
  job?.timeSlot ||
  job?.deliverySlot ||
  job?.slot ||
  job?.order?.timeSlot ||
  "N/A";

const formatStopId = (job) =>
  job?.order?.orderNumber ||
  job?.orderNumber ||
  job?.id?.slice(0, 8)?.toUpperCase() ||
  "N/A";

const getWeekDates = (date) => {
  const selected = new Date(`${date}T00:00:00`);
  const day = selected.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;

  const monday = new Date(selected);
  monday.setDate(selected.getDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const current = new Date(monday);
    current.setDate(monday.getDate() + index);

    return {
      date: current.toLocaleDateString("en-CA"),
      day: current.toLocaleDateString("en-IN", { weekday: "short" }),
      number: current.getDate(),
    };
  });
};

const Deliveries = () => {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString("en-CA");

  const [selectedDate, setSelectedDate] = useState(today);
  const [jobs, setJobs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [autoAssigning, setAutoAssigning] = useState(false);
  const [error, setError] = useState("");

  const loadDeliveries = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const response = await getAdminDeliveryJobs({
        page: 1,
        limit: 100,
        date: selectedDate,
      });

      setJobs(extractJobs(response));
      setSelectedIds([]);
    } catch (err) {
      console.error("Delivery loading error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load deliveries."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadDeliveries();
  }, [loadDeliveries]);

  const weekDates = useMemo(
    () => getWeekDates(selectedDate),
    [selectedDate]
  );

  const filteredStops = useMemo(() => {
    return jobs.filter((job) => {
      const status = getJobStatus(job.status);

      const searchText = [
        formatStopId(job),
        getCustomerName(job),
        getArea(job),
        getPartnerName(job),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        searchQuery.toLowerCase()
      );

      if (!matchesSearch) return false;

      if (activeTab === "unassigned") {
        return status === "Unassigned";
      }

      if (activeTab === "missed") {
        return status === "Missed";
      }

      if (activeTab === "delivered") {
        return status === "Delivered";
      }

      return true;
    });
  }, [jobs, searchQuery, activeTab]);

  const stats = useMemo(() => {
    const delivered = jobs.filter(
      (job) => getJobStatus(job.status) === "Delivered"
    ).length;

    const missed = jobs.filter(
      (job) => getJobStatus(job.status) === "Missed"
    ).length;

    const unassigned = jobs.filter(
      (job) => getJobStatus(job.status) === "Unassigned"
    ).length;

    return [
      { id: 1, label: "Total delivery stops", count: jobs.length },
      { id: 2, label: "Delivered", count: delivered },
      {
        id: 3,
        label: "Pending / Unassigned",
        count: unassigned + missed,
      },
    ];
  }, [jobs]);

  const tabs = [
    { id: "all", label: "All" },
    { id: "unassigned", label: "Unassigned" },
    { id: "missed", label: "Missed" },
    { id: "delivered", label: "Delivered" },
  ];

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case "Missed":
        return "bg-[#FBEAEA] text-[#B83232]";
      case "Unassigned":
        return "bg-[#FBF0D9] text-[#A86A14]";
      case "On route":
        return "bg-[#F3F2EC] text-[#4E594C]";
      case "Delivered":
        return "bg-[#E5F2E8] text-[#1D4E35]";
      case "Assigned":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Navigate to the selected stop details page
  const handleViewDetails = (job) => {
    const jobId = getJobId(job);

    if (!jobId) {
      alert("Delivery Job ID is missing.");
      return;
    }

    navigate(`/deliveries/${jobId}`, {
      state: {
        job,
        selectedDate,
      },
    });
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedIds(filteredStops.map(getJobId).filter(Boolean));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleAssignPartner = async () => {
    const selectedJobs = jobs.filter((job) =>
      selectedIds.includes(getJobId(job))
    );

    if (!selectedJobs.length) {
      alert("Please select at least one delivery stop.");
      return;
    }

    const partnerId = window.prompt(
      "Enter delivery partner UUID:"
    );

    if (!partnerId?.trim()) return;

    const validJobs = selectedJobs.filter((job) => getOrderId(job));

    if (!validJobs.length) {
      alert("Selected records do not contain order IDs.");
      return;
    }

    try {
      setAssigning(true);

      for (const job of validJobs) {
        await assignDeliveryJob({
          orderId: getOrderId(job),
          deliveryPartnerId: partnerId.trim(),
        });
      }

      alert(`${validJobs.length} delivery job(s) assigned successfully.`);

      setSelectedIds([]);
      await loadDeliveries(false);
    } catch (err) {
      console.error("Assignment error:", err);

      alert(
        err?.response?.data?.message ||
          "Unable to assign delivery partner."
      );

      await loadDeliveries(false);
    } finally {
      setAssigning(false);
    }
  };

  const handleAutoAssign = async () => {
    const confirmed = window.confirm(
      "Automatically assign all eligible unassigned deliveries for this date?"
    );

    if (!confirmed) return;

    try {
      setAutoAssigning(true);

      await autoAssignDeliveryJobs({
        scheduledDate: selectedDate,
      });

      alert("Auto assignment request completed.");
      await loadDeliveries(false);
    } catch (err) {
      console.error("Auto assignment error:", err);

      alert(
        err?.response?.data?.message ||
          "Auto assignment failed."
      );
    } finally {
      setAutoAssigning(false);
    }
  };

  const changeWeek = (direction) => {
    const date = new Date(`${selectedDate}T00:00:00`);
    date.setDate(date.getDate() + direction * 7);
    setSelectedDate(date.toLocaleDateString("en-CA"));
  };

  const selectedAll =
    filteredStops.length > 0 &&
    filteredStops.every((job) => selectedIds.includes(getJobId(job)));

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332]">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 text-left">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight !text-[#1A4331] mb-2">
              Deliveries
            </h1>

            <p className="text-sm text-[#6B7267]">
              Assign delivery partners and resolve failed stops.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => loadDeliveries(false)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 border border-[#E2E0D8] bg-white px-4 py-2.5 rounded-lg text-sm disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <button
              onClick={handleAutoAssign}
              disabled={autoAssigning}
              className="inline-flex items-center gap-2 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg disabled:opacity-50"
            >
              <Truck className="w-4 h-4" />
              {autoAssigning ? "Assigning..." : "Auto assign"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              onClick={() => loadDeliveries()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm"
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

        {/* Date Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1A4331]">
            <Calendar className="w-4 h-4" />

            <span>
              {new Date(`${weekDates[0].date}T00:00:00`).toLocaleDateString(
                "en-IN",
                { day: "numeric", month: "long" }
              )}
              {" – "}
              {new Date(`${weekDates[6].date}T00:00:00`).toLocaleDateString(
                "en-IN",
                { day: "numeric", month: "long", year: "numeric" }
              )}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              title="Previous week"
              onClick={() => changeWeek(-1)}
              className="p-1 hover:text-[#1A4331]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              title="Next week"
              onClick={() => changeWeek(1)}
              className="p-1 hover:text-[#1A4331]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Date Selector */}
        <div className="grid grid-cols-7 gap-2.5 mb-6">
          {weekDates.map((item) => {
            const isSelected = selectedDate === item.date;

            return (
              <button
                key={item.date}
                onClick={() => setSelectedDate(item.date)}
                className={`flex flex-col items-center justify-center py-3 rounded-xl border transition-colors ${
                  isSelected
                    ? "bg-[#1B4332] border-[#1B4332] text-white"
                    : "bg-white border-[#E6E4DC] text-[#1A4331] hover:bg-[#F5F4EE]"
                }`}
              >
                <span
                  className={`text-[11px] font-medium mb-0.5 ${
                    isSelected ? "text-[#DCE5DF]" : "text-[#6B7267]"
                  }`}
                >
                  {item.day}
                </span>

                <span className="text-sm font-semibold">
                  {item.number}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8C9288] absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              placeholder="Search stop, area or partner"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <button
            title="Filters"
            className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] p-2.5 rounded-lg"
          >
            <ListFilter className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs and Bulk Actions */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
                    activeTab === tab.id
                      ? "bg-[#1B4332] text-white"
                      : "bg-white border border-[#E2E0D8] text-[#1A4331]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <h2 className="text-lg font-medium !text-[#1A4331] text-left">
              Delivery stops
            </h2>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleAssignPartner}
              disabled={assigning || selectedIds.length === 0}
              className="inline-flex items-center gap-2 bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-xs font-medium px-3.5 py-2 rounded-lg disabled:opacity-50"
            >
              <ChevronDown className="w-3.5 h-3.5" />

              {assigning
                ? "Assigning..."
                : `Assign selected (${selectedIds.length})`}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">
                  <th className="py-3.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={selectedAll}
                      onChange={handleSelectAll}
                      className="w-4 h-4 accent-[#1B4332] cursor-pointer"
                    />
                  </th>

                  <th className="py-3.5 px-4">Stop / Customer</th>
                  <th className="py-3.5 px-4">Area</th>
                  <th className="py-3.5 px-4">Partner</th>
                  <th className="py-3.5 px-4">Time slot</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 pr-5 pl-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4] text-sm">
                {loading ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="py-12 text-center text-sm text-[#6B7267]"
                    >
                      Loading delivery records...
                    </td>
                  </tr>
                ) : filteredStops.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="py-12 text-center text-sm text-[#6B7267]"
                    >
                      No matching delivery stops found.
                    </td>
                  </tr>
                ) : (
                  filteredStops.map((job) => {
                    const id = getJobId(job);
                    const status = getJobStatus(job.status);

                    return (
                      <tr
                        key={id}
                        className="hover:bg-[#FAF9F5] transition-colors"
                      >
                        <td className="py-4 pl-4 pr-2">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(id)}
                            onChange={() => handleSelectRow(id)}
                            className="w-4 h-4 accent-[#1B4332] cursor-pointer"
                          />
                        </td>

                        <td className="py-4 px-4">
                          <div className="font-semibold text-[#1A4331] text-xs">
                            {formatStopId(job)}
                          </div>

                          <div className="text-xs text-[#6B7267] mt-0.5">
                            {getCustomerName(job)}
                          </div>
                        </td>

                        <td className="py-4 px-4 text-xs text-[#2D332C]">
                          {getArea(job)}
                        </td>

                        <td className="py-4 px-4 text-xs text-[#2D332C]">
                          {getPartnerName(job)}
                        </td>

                        <td className="py-4 px-4 text-xs text-[#2D332C]">
                          {getTimeSlot(job)}
                        </td>

                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(status)}`}
                          >
                            {status}
                          </span>
                        </td>

                        {/* View Details Action */}
                        <td className="py-4 pr-5 pl-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleViewDetails(job)}
                            disabled={!id}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A4331] hover:text-[#2E6445] hover:underline disabled:opacity-40"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 border-t border-[#EFECE4] bg-white text-xs text-[#6B7267]">
            Showing {loading ? 0 : filteredStops.length} records
          </div>
        </div>
      </div>
    </div>
  );
};

export default Deliveries;
