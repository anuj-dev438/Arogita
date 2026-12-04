
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Info,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CalendarDays,
  Pause,
  Play,
  X,
  RefreshCw,
} from "lucide-react";
import { useLocation, useParams } from "react-router-dom";

import {
  getDeliveryCalendar,
  getPauseSummary,
  pauseSubscription,
  cancelPauseDate,
  resumeSubscription,
  getSubscriptionDetails,
  getUserSubscriptions,
} from "../../services/deliveryCalendarService";

// Parse YYYY-MM-DD as local date to avoid UTC date shifting.
const parseLocalDate = (value) => {
  if (!value) return null;

  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (value) => {
  const date = typeof value === "string" ? parseLocalDate(value) : value;

  if (!date || Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getErrorMessage = (error) => {
  return error?.message || "Something went wrong. Please try again.";
};

const getStatusDetails = (status) => {
  const statuses = {
    SCHEDULED: {
      label: "Scheduled",
      className: "bg-green-100 text-green-800",
      dot: "bg-green-600",
    },
    PAUSED: {
      label: "Paused",
      className: "bg-orange-100 text-orange-800",
      dot: "bg-orange-500",
    },
    DELIVERED: {
      label: "Delivered",
      className: "bg-blue-100 text-blue-800",
      dot: "bg-blue-600",
    },
    NO_DELIVERY: {
      label: "No delivery",
      className: "bg-gray-100 text-gray-600",
      dot: "bg-gray-400",
    },
    GRACE_DELIVERY: {
      label: "Grace delivery",
      className: "bg-purple-100 text-purple-800",
      dot: "bg-purple-600",
    },
  };

  return statuses[status] || statuses.NO_DELIVERY;
};

const getSubscriptionIdFromResponse = (subscription) => {
  return (
    subscription?.id ||
    subscription?.subscriptionId ||
    subscription?.subscription?.id ||
    null
  );
};

const DeliveryCalendar = () => {
  const params = useParams();
  const location = useLocation();

  const routeSubscriptionId =
    params.subscriptionId ||
    params.id ||
    location.state?.subscriptionId ||
    location.state?.subscription?.id ||
    location.state?.plan?.id ||
    null;

  const [subscriptionId, setSubscriptionId] = useState(routeSubscriptionId);

  const [subscription, setSubscription] = useState(null);
  const [calendar, setCalendar] = useState(null);

  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedStartDate, setSelectedStartDate] = useState("");
  const [selectedEndDate, setSelectedEndDate] = useState("");
  const [selectedPausedDate, setSelectedPausedDate] = useState("");

  const [pauseSummary, setPauseSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth() + 1;

  // Load subscription ID, subscription details and calendar.
  const loadCalendar = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      let activeId = subscriptionId || routeSubscriptionId;

      // If the page was opened without an ID, use the customer's subscriptions.
      if (!activeId) {
        const subscriptionsResponse = await getUserSubscriptions();

        const subscriptions = Array.isArray(subscriptionsResponse)
          ? subscriptionsResponse
          : subscriptionsResponse?.subscriptions || [];

        const firstSubscription = subscriptions[0];
        activeId = getSubscriptionIdFromResponse(firstSubscription);

        if (!activeId) {
          throw new Error("No subscription was found in your account.");
        }

        setSubscriptionId(activeId);
      }

      const [detailsResult, calendarResult] = await Promise.all([
        getSubscriptionDetails(activeId),
        getDeliveryCalendar(activeId, year, month),
      ]);

      setSubscription(detailsResult);
      setCalendar(calendarResult);
    } catch (err) {
      setError(getErrorMessage(err));
      setSubscription(null);
      setCalendar(null);
    } finally {
      setLoading(false);
    }
  }, [subscriptionId, routeSubscriptionId, year, month]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  // Refresh data after an action.
  const refreshCalendar = async () => {
    if (!subscriptionId) return;

    try {
      const [detailsResult, calendarResult] = await Promise.all([
        getSubscriptionDetails(subscriptionId),
        getDeliveryCalendar(subscriptionId, year, month),
      ]);

      setSubscription(detailsResult);
      setCalendar(calendarResult);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Calendar data comes from backend: calendar.days.
  const days = useMemo(() => {
    return Array.isArray(calendar?.days) ? calendar.days : [];
  }, [calendar]);

  const daysByDate = useMemo(() => {
    const map = new Map();

    days.forEach((day) => {
      if (day?.date) map.set(day.date, day);
    });

    return map;
  }, [days]);

  // Calendar layout.
  const calendarCells = useMemo(() => {
    const firstDay = new Date(year, month - 1, 1);
    const daysInMonth = new Date(year, month, 0).getDate();

    // Sunday-first calendar.
    const leadingEmptyCells = firstDay.getDay();

    const cells = [];

    for (let i = 0; i < leadingEmptyCells; i++) {
      cells.push(null);
    }

    for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
      const date = new Date(year, month - 1, dayNumber);
      const dateKey = formatDateKey(date);

      cells.push(daysByDate.get(dateKey) || {
        date: dateKey,
        status: "NO_DELIVERY",
        isPausable: false,
      });
    }

    return cells;
  }, [year, month, daysByDate]);

  const monthLabel = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const changeMonth = (direction) => {
    setCurrentMonth((previous) => {
      return new Date(
        previous.getFullYear(),
        previous.getMonth() + direction,
        1
      );
    });

    setSelectedStartDate("");
    setSelectedEndDate("");
    setSelectedPausedDate("");
    setPauseSummary(null);
    setActionMessage("");
  };

  // Select a date range for pausing.
  const handleDateClick = (day) => {
    if (!day?.date) return;

    if (day.status === "PAUSED") {
      setSelectedPausedDate(day.date);
      setSelectedStartDate("");
      setSelectedEndDate("");
      setPauseSummary(null);
      return;
    }

    setSelectedPausedDate("");

    if (!day.isPausable || day.status !== "SCHEDULED") {
      return;
    }

    if (!selectedStartDate || selectedEndDate) {
      setSelectedStartDate(day.date);
      setSelectedEndDate("");
      setPauseSummary(null);
      setActionMessage("");
      return;
    }

    if (day.date < selectedStartDate) {
      setSelectedStartDate(day.date);
      setSelectedEndDate("");
      setPauseSummary(null);
      return;
    }

    setSelectedEndDate(day.date);
  };

  // Fetch pause preview when both dates are selected.
  useEffect(() => {
    if (!subscriptionId || !selectedStartDate || !selectedEndDate) {
      setPauseSummary(null);
      return;
    }

    let cancelled = false;

    const loadSummary = async () => {
      setSummaryLoading(true);

      try {
        const result = await getPauseSummary(
          subscriptionId,
          selectedStartDate,
          selectedEndDate
        );

        if (!cancelled) {
          setPauseSummary(result);
        }
      } catch (err) {
        if (!cancelled) {
          setPauseSummary(null);
          setActionMessage(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) setSummaryLoading(false);
      }
    };

    loadSummary();

    return () => {
      cancelled = true;
    };
  }, [subscriptionId, selectedStartDate, selectedEndDate]);

  // Submit pause request.
  const handlePause = async () => {
    if (!subscriptionId || !selectedStartDate || !selectedEndDate) {
      setActionMessage("Please select a start date and an end date.");
      return;
    }

    setActionLoading(true);
    setActionMessage("");

    try {
      const result = await pauseSubscription(subscriptionId, {
        startDate: selectedStartDate,
        endDate: selectedEndDate,
        mode: "SPECIFIC_DATES",
        reason: "Customer requested pause from delivery calendar",
      });

      setActionMessage(
        result?.message || "Pause request submitted successfully."
      );

      setSelectedStartDate("");
      setSelectedEndDate("");
      setPauseSummary(null);

      await refreshCalendar();
    } catch (err) {
      setActionMessage(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Cancel a pending pause request.
  const handleCancelPause = async () => {
    if (!subscriptionId || !selectedPausedDate) return;

    setActionLoading(true);
    setActionMessage("");

    try {
      const result = await cancelPauseDate(
        subscriptionId,
        selectedPausedDate
      );

      setActionMessage(
        result?.message || "Pause request cancelled successfully."
      );

      setSelectedPausedDate("");
      await refreshCalendar();
    } catch (err) {
      setActionMessage(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  // Resume an indefinitely paused subscription.
  const handleResume = async () => {
    if (!subscriptionId) return;

    setActionLoading(true);
    setActionMessage("");

    try {
      const result = await resumeSubscription(subscriptionId);

      setActionMessage(
        result?.message || "Subscription resumed successfully."
      );

      await refreshCalendar();
    } catch (err) {
      setActionMessage(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  const subscriptionItems = subscription?.items || [];
  const subscriptionStatus = subscription?.status || "";

  const canResume =
    subscriptionStatus === "PAUSED" ||
    subscription?.isIndefinitePause === true;

  const planName =
    subscription?.plan?.name ||
    subscription?.planName ||
    "Subscription";

  const startDate = subscription?.startsOn;
  const endDate = subscription?.endsOn;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-green-700" size={34} />
        <p className="text-gray-600">Loading delivery calendar...</p>
      </div>
    );
  }

  if (error && !calendar) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <h2 className="font-semibold text-red-800">
            Unable to load delivery calendar
          </h2>

          <p className="mt-2 text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={loadCalendar}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-white hover:bg-green-900"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="text-green-800" size={25} />
            <h1 className="text-2xl font-bold text-[#0B3D27]">
              Delivery Calendar
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            View your scheduled, delivered and paused deliveries.
          </p>
        </div>

        <button
          type="button"
          onClick={loadCalendar}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Subscription details from API */}
      <section className="mb-6 rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row">
          <div>
            <p className="text-sm text-gray-500">Your subscription</p>

            <h2 className="mt-1 text-xl font-bold text-[#0B3D27]">
              {planName}
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Status:{" "}
              <span className="font-semibold text-gray-800">
                {subscriptionStatus || "—"}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Starts on</p>
              <p className="mt-1 font-semibold text-gray-800">
                {formatDisplayDate(startDate)}
              </p>
            </div>

            <div>
              <p className="text-gray-500">Ends on</p>
              <p className="mt-1 font-semibold text-gray-800">
                {formatDisplayDate(endDate)}
              </p>
            </div>
          </div>
        </div>

        {subscriptionItems.length > 0 && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            <p className="mb-2 text-sm font-semibold text-gray-700">
              Subscription items
            </p>

            <div className="flex flex-wrap gap-2">
              {subscriptionItems.map((item) => (
                <div
                  key={item.id || item.variantId}
                  className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900"
                >
                  <span className="font-medium">
                    {item.variant?.product?.name ||
                      item.productName ||
                      item.variant?.variantName ||
                      "Product"}
                  </span>

                  {item.variant?.variantName && (
                    <span className="text-green-700">
                      {" "}· {item.variant.variantName}
                    </span>
                  )}

                  <span className="ml-2 font-semibold">
                    × {Number(item.dailyQuantity ?? item.quantity ?? 0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {canResume && (
          <button
            type="button"
            onClick={handleResume}
            disabled={actionLoading}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-50"
          >
            {actionLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Play size={16} />
            )}
            Resume subscription
          </button>
        )}
      </section>

      {/* Calendar */}
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            aria-label="Previous month"
          >
            <ChevronLeft size={20} />
          </button>

          <h2 className="text-lg font-bold text-gray-800">
            {monthLabel}
          </h2>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-50"
            aria-label="Next month"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Legend */}
        <div className="mb-5 flex flex-wrap gap-x-4 gap-y-2">
          {[
            ["bg-green-600", "Scheduled"],
            ["bg-blue-600", "Delivered"],
            ["bg-orange-500", "Paused"],
            ["bg-purple-600", "Grace delivery"],
            ["bg-gray-400", "No delivery"],
          ].map(([color, label]) => (
            <div key={label} className="flex items-center gap-2 text-xs text-gray-600">
              <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
              {label}
            </div>
          ))}
        </div>

        {/* Weekday headings */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="py-2 text-xs font-semibold text-gray-500 sm:text-sm"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar dates */}
        <div className="grid grid-cols-7 gap-1">
          {calendarCells.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="min-h-20" />;
            }

            const date = parseLocalDate(day.date);
            const status = getStatusDetails(day.status);

            const isSelected =
              day.date === selectedStartDate ||
              day.date === selectedEndDate ||
              day.date === selectedPausedDate;

            const isInRange =
              selectedStartDate &&
              selectedEndDate &&
              day.date >= selectedStartDate &&
              day.date <= selectedEndDate;

            const dayNumber = date?.getDate();

            return (
              <button
                key={day.date}
                type="button"
                onClick={() => handleDateClick(day)}
                disabled={
                  !day.isPausable &&
                  day.status !== "PAUSED"
                }
                title={`${day.date} · ${status.label}`}
                className={[
                  "relative flex min-h-20 flex-col items-center justify-start rounded-xl border p-1.5 transition sm:min-h-24 sm:p-2",
                  isSelected
                    ? "border-green-700 bg-green-50 ring-2 ring-green-600"
                    : isInRange
                      ? "border-green-300 bg-green-50"
                      : "border-gray-100 bg-white",
                  day.isPausable || day.status === "PAUSED"
                    ? "cursor-pointer hover:border-green-400 hover:bg-green-50"
                    : "cursor-default",
                ].join(" ")}
              >
                <span className="text-sm font-semibold text-gray-800">
                  {dayNumber}
                </span>

                <span
                  className={`mt-1 h-2 w-2 rounded-full ${status.dot}`}
                />

                <span className="mt-1 hidden text-[10px] font-medium sm:block">
                  {status.label}
                </span>

                {day.items?.length > 0 && (
                  <span className="mt-1 hidden max-w-full truncate text-[9px] text-gray-500 md:block">
                    {day.items
                      .map((item) => item.productName)
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                )}

                {day.isPausable && (
                  <span className="mt-1 hidden text-[9px] text-green-700 sm:block">
                    Select to pause
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
          <Info size={16} className="mt-0.5 shrink-0" />
          Select a pausable scheduled date to choose the pause period. The
          backend controls availability according to the 9:00 PM cutoff.
        </p>
      </section>

      {/* Selected date range */}
      {selectedStartDate && (
        <section className="mt-6 rounded-2xl border border-green-200 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Pause delivery dates
          </h3>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Start date</p>
              <p className="mt-1 font-semibold text-gray-800">
                {formatDisplayDate(selectedStartDate)}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">End date</p>
              <p className="mt-1 font-semibold text-gray-800">
                {selectedEndDate
                  ? formatDisplayDate(selectedEndDate)
                  : "Select another date"}
              </p>
            </div>
          </div>

          {summaryLoading && (
            <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
              <Loader2 size={16} className="animate-spin" />
              Calculating pause summary...
            </div>
          )}

          {pauseSummary && (
            <div className="mt-4 rounded-xl bg-green-50 p-4">
              <h4 className="font-semibold text-green-900">
                Pause summary
              </h4>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-green-700">
                    Deliveries affected
                  </p>
                  <p className="mt-1 text-lg font-bold text-green-900">
                    {pauseSummary.pausedDeliveriesCount ?? 0}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-green-700">
                    Current end date
                  </p>
                  <p className="mt-1 font-semibold text-green-900">
                    {formatDisplayDate(pauseSummary.currentEndsOn)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-green-700">
                    Extended end date
                  </p>
                  <p className="mt-1 font-semibold text-green-900">
                    {formatDisplayDate(pauseSummary.extendedEndsOn)}
                  </p>
                </div>
              </div>

              {pauseSummary.message && (
                <p className="mt-3 text-sm text-green-800">
                  {pauseSummary.message}
                </p>
              )}
            </div>
          )}

          {actionMessage && (
            <p className="mt-3 text-sm text-gray-700" role="status">
              {actionMessage}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handlePause}
              disabled={
                !selectedEndDate ||
                summaryLoading ||
                actionLoading
              }
              className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Pause size={16} />
              )}
              Confirm pause
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedStartDate("");
                setSelectedEndDate("");
                setPauseSummary(null);
                setActionMessage("");
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <X size={16} />
              Clear selection
            </button>
          </div>
        </section>
      )}

      {/* Selected paused date */}
      {selectedPausedDate && (
        <section className="mt-6 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <h3 className="font-bold text-orange-900">
            Paused delivery
          </h3>

          <p className="mt-2 text-sm text-orange-800">
            Selected date: {formatDisplayDate(selectedPausedDate)}
          </p>

          <p className="mt-2 text-xs text-orange-700">
            The backend allows cancellation only while the pause request is
            still pending.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCancelPause}
              disabled={actionLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-800 disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <X size={16} />
              )}
              Cancel pause request
            </button>

            <button
              type="button"
              onClick={() => setSelectedPausedDate("")}
              className="rounded-lg border border-orange-300 px-4 py-2 text-sm font-semibold text-orange-900 hover:bg-orange-100"
            >
              Close
            </button>
          </div>
        </section>
      )}

      {/* API action result */}
      {actionMessage && !selectedStartDate && !selectedPausedDate && (
        <div
          className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700"
          role="status"
        >
          {actionMessage}
        </div>
      )}

      {/* API data count */}
      <p className="mt-4 text-right text-xs text-gray-400">
        {days.length} calendar days loaded from your subscription
      </p>
    </div>
  );
};

export default DeliveryCalendar;
