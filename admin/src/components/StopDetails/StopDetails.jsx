
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  RefreshCw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import {
  useParams,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  getAdminDeliveryJobs,
  resendDeliveryOtp,
} from "../../services/deliveryService";

// Extract jobs from common API response structures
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

const getJobId = (job) => job?.id || job?._id;

const getOrder = (job) => job?.order || {};

const getCustomer = (job) =>
  job?.customer ||
  getOrder(job)?.customer ||
  getOrder(job)?.user ||
  {};

const getPartner = (job) =>
  job?.deliveryPartner ||
  job?.partner ||
  {};

const getAddress = (job) =>
  job?.address ||
  getOrder(job)?.deliveryAddress ||
  getOrder(job)?.address ||
  {};

const getStatus = (status = "") => {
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

const formatDate = (date) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const getDateLabel = (job) =>
  formatDate(
    job?.scheduledDate ||
    job?.deliveryDate ||
    job?.date ||
    getOrder(job)?.scheduledDate
  );

const getTime = (activity) =>
  activity?.time ||
  activity?.createdAt ||
  activity?.timestamp ||
  activity?.date ||
  "";

const getActivities = (job) => {
  const records =
    job?.activities ||
    job?.timeline ||
    job?.events ||
    job?.history ||
    getOrder(job)?.activities ||
    [];

  if (!Array.isArray(records)) return [];

  return records.map((item, index) => ({
    id: item.id || item._id || index,
    title:
      item.title ||
      item.action ||
      item.status ||
      "Delivery update",
    description:
      item.description ||
      item.message ||
      item.note ||
      "",
    time: getTime(item)
      ? new Date(getTime(item)).toLocaleString("en-IN")
      : "N/A",
    dotColor: "bg-[#1B4332]",
  }));
};

const StopDetails = ({
  onBack,
  onReassign,
  onReschedule,
}) => {
  const { jobId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Initial job passed from Deliveries.jsx
  const initialJob = location.state?.job || null;

  const selectedDate =
    location.state?.selectedDate ||
    new Date().toLocaleDateString("en-CA");

  const [job, setJob] = useState(initialJob);
  const [loading, setLoading] = useState(false);
  const [loadingOtp, setLoadingOtp] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  // Fetch actual delivery job from backend
  const loadJobDetails = useCallback(async () => {
    if (!jobId) {
      setMessage({
        type: "error",
        text: "Delivery Job ID is missing.",
      });
      return;
    }

    try {
      setLoading(true);
      setMessage({ type: "", text: "" });

      const response = await getAdminDeliveryJobs({
        page: 1,
        limit: 100,
        date: selectedDate,
      });

      const records = extractJobs(response);

      const matchedJob = records.find(
        (item) => String(getJobId(item)) === String(jobId)
      );

      if (!matchedJob) {
        if (!initialJob) {
          throw new Error(
            "Delivery job not found for the selected date."
          );
        }

        return;
      }

      setJob(matchedJob);
    } catch (error) {
      console.error("Stop details loading error:", error);

      setMessage({
        type: "error",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Unable to load delivery details.",
      });
    } finally {
      setLoading(false);
    }
  }, [jobId, selectedDate, initialJob]);

  useEffect(() => {
    loadJobDetails();
  }, [loadJobDetails]);

  // Dynamic job information
  const status = getStatus(job?.status);

  const customer = getCustomer(job || {});
  const partner = getPartner(job || {});
  const address = getAddress(job || {});
  const order = getOrder(job || {});

  const stopId =
    order?.orderNumber ||
    job?.orderNumber ||
    job?.id?.slice(0, 8)?.toUpperCase() ||
    jobId;

  const area =
    job?.zone ||
    job?.area ||
    address?.area ||
    address?.city ||
    "N/A";

  const dateLabel = getDateLabel(job);

  // Dynamic delivery details
  const details = useMemo(() => {
    if (!job) return [];

    const rows = [
      {
        label: "Order ID",
        value: order?.orderNumber || order?.id || job?.orderId,
      },
      {
        label: "Customer name",
        value: customer?.name || customer?.fullName,
      },
      {
        label: "Customer phone",
        value: customer?.phone || customer?.mobile,
      },
      {
        label: "Delivery address",
        value:
          address?.fullAddress ||
          address?.formattedAddress ||
          address?.address ||
          address?.street,
      },
      {
        label: "Area",
        value: area,
      },
      {
        label: "Delivery partner",
        value:
          partner?.name ||
          partner?.fullName ||
          job?.partnerName ||
          "Unassigned",
      },
      {
        label: "Partner phone",
        value: partner?.phone || partner?.mobile,
      },
      {
        label: "Time slot",
        value:
          job?.timeSlot ||
          job?.deliverySlot ||
          job?.slot ||
          order?.timeSlot,
      },
      {
        label: "Scheduled date",
        value: dateLabel,
      },
      {
        label: "Status",
        value: status,
      },
    ];

    return rows.filter(
      (row) =>
        row.value !== undefined &&
        row.value !== null &&
        row.value !== ""
    );
  }, [job, order, customer, partner, address, area, dateLabel, status]);

  // Dynamic activity timeline
  const activities = useMemo(
    () => getActivities(job || {}),
    [job]
  );

  const getStatusBadgeStyle = (currentStatus) => {
    switch (currentStatus) {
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

  // Back navigation
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate("/deliveries");
    }
  };

  // Resend Delivery OTP API
  const handleResendOtp = async () => {
    if (!jobId) {
      setMessage({
        type: "error",
        text: "Delivery Job ID is missing.",
      });
      return;
    }

    try {
      setLoadingOtp(true);
      setMessage({ type: "", text: "" });

      const response = await resendDeliveryOtp(jobId);

      setMessage({
        type: "success",
        text:
          response?.message ||
          response?.data?.message ||
          "Delivery OTP sent successfully.",
      });
    } catch (error) {
      console.error("Resend OTP error:", error);

      setMessage({
        type: "error",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Failed to resend delivery OTP.",
      });
    } finally {
      setLoadingOtp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF7] p-2 md:p-4 font-sans text-[#1A4331]">
      <div className="max-w-7xl mx-auto">

        {/* Back Navigation */}
       <button
  type="button"
  onClick={handleBack}
  className="flex w-full justify-start items-center gap-1 text-xs text-left font-medium text-[#1A4331] hover:underline mb-2.5 cursor-pointer"
>
  <ChevronLeft className="w-3.5 h-3.5" />
  <span>Back to deliveries</span>
</button>

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-7">
          <div>
            <div className=" flex items-center gap-3 !mb-2">
              <h1 className="!text-3xl font-medium tracking-tight text-left !text-[#1A4331]">
                Stop {stopId || jobId}
              </h1>

              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(status)}`}
              >
                {status}
              </span>
            </div>

            <p className="text-xs text-[#6B7267] text-left !mt-0">
              {area} · {dateLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start">
            <button
              type="button"
              onClick={onReassign}
              className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Reassign stop
            </button>

            <button
              type="button"
              onClick={onReschedule}
              className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-xs font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Reschedule delivery
            </button>
          </div>
        </div>

        {/* OTP Message */}
        {message.text && (
          <div
            role="alert"
            className={`mb-5 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
              message.type === "success"
                ? "bg-[#E5F2E8] border-[#C8E0CE] text-[#1D4E35]"
                : "bg-[#FBEAEA] border-[#F0CACA] text-[#B83232]"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}

            <span>{message.text}</span>
          </div>
        )}

        {/* Two Column Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

          {/* Delivery Details */}
          <div className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <h2 className="text-lg font-medium text-left !text-[#1A4331] mb-4">
              Delivery details
            </h2>

            <div className="divide-y divide-[#EFECE4]">
              {loading && !job ? (
                <div className="py-8 text-center text-xs text-[#6B7267]">
                  Loading delivery details...
                </div>
              ) : details.length > 0 ? (
                details.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-3.5 first:pt-2 last:pb-1 text-xs gap-4"
                  >
                    <span className="text-[#6B7267]">
                      {row.label}
                    </span>

                    <span className="font-semibold text-[#1A4331] text-right break-all">
                      {row.value}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-xs text-[#6B7267]">
                  No delivery details available.
                </div>
              )}
            </div>

            {/* Resend OTP */}
            <div className="mt-5 pt-5 border-t border-[#EFECE4]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-left text-[#1A4331]">
                    Delivery OTP
                  </h3>
                  <p className="text-xs text-[#6B7267] text-left mt-1">
                    Resend OTP to the customer.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={loadingOtp || !jobId}
                  className="inline-flex items-center text-left justify-center gap-2 bg-[#1B4332] hover:bg-[#143326] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium px-4 py-2.5 rounded-lg transition-colors"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      loadingOtp ? "animate-spin" : ""
                    }`}
                  />

                  {loadingOtp ? "Sending..." : "Resend OTP"}
                </button>
              </div>

              {!jobId && (
                <p className="text-[11px] text-[#B83232] text-left mt-2">
                  Delivery Job ID is required to resend OTP.
                </p>
              )}
            </div>
          </div>

          {/* Stop Activity */}
          <div className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <h2 className="text-lg font-medium text-left !text-[#1A4331] mb-5">
              Stop activity
            </h2>

            <div>
              {activities.length > 0 ? (
                activities.map((item, index) => {
                  const isLast = index === activities.length - 1;

                  return (
                    <div
                      key={item.id}
                      className="relative flex items-start gap-3.5"
                    >
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-[4.5px] top-3.5 w-[1.5px] h-[calc(100%-4px)] bg-[#D9E2DC]"
                        />
                      )}

                      <span
                        className={`relative z-10 mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${item.dotColor}`}
                      />

                      <div
                        className={`flex-1 flex items-start justify-between gap-4 ${
                          isLast ? "pb-0" : "pb-5"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#1A4331] text-left">
                            {item.title}
                          </div>

                          <div className="text-xs text-[#6B7267] mt-0.5 text-left">
                            {item.description}
                          </div>
                        </div>

                        <span className="text-xs text-[#6B7267] tabular-nums shrink-0 text-left">
                          {item.time}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-[#6B7267]">
                  {loading
                    ? "Loading activity..."
                    : "No activity records available."}
                </p>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StopDetails;
