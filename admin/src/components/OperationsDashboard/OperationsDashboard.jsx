
import React, { useEffect, useState } from "react";
import {
  Truck,
  Clock,
  ChevronRight,
  Users,
  MessageCircleWarning,
  AlertTriangle,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import { getDashboardStats } from "../../services/dashboardService";

export default function OperationsDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardStats();

      // ResponseUtil.success() response handling
      const dashboardData = response?.data?.data ?? response?.data ?? response;

      setStats(dashboardData);
    } catch (err) {
      console.error("Dashboard API Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <RefreshCw className="h-8 w-8 animate-spin text-[#18482c]" />
        <p className="text-sm font-medium text-[#64746a]">
          Loading dashboard data...
        </p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="mx-auto max-w-[1200px] rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />

        <h2 className="mt-3 text-lg font-semibold text-[#18482c]">
          Failed to load dashboard
        </h2>

        <p className="mt-2 text-sm text-red-500">{error}</p>

        <button
          onClick={fetchDashboardStats}
          className="mt-5 rounded-xl bg-[#18482c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#23603a]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!stats) return null;

  // Backend Data
  const {
    users = {},
    subscriptions = {},
    orders = {},
    revenue = {},
    complaints = {},
    deliveries = {},
    deliveryOverview = {},
  } = stats;

  const completed = Number(deliveryOverview.completedToday || 0);
  const inProgress = Number(deliveryOverview.jobsInProgress || 0);
  const failed = Number(deliveryOverview.failedDeliveries || 0);

  const totalStops = completed + inProgress;
  const completionPercentage =
    totalStops > 0
      ? Math.round((completed / totalStops) * 100)
      : 0;

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: revenue.currency || "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  // Attention Items
  const attentionItems = [
    {
      id: 1,
      title: "Pending complaints",
      subtitle: "Customer complaints need attention",
      count: complaints.pending || 0,
      icon: MessageCircleWarning,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
      countColor: "text-red-600",
    },
    {
      id: 2,
      title: "Pending deliveries",
      subtitle: "Delivery jobs waiting for completion",
      count: deliveries.pending || 0,
      icon: Truck,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      countColor: "text-amber-600",
    },
    {
      id: 3,
      title: "Failed deliveries",
      subtitle: "Deliveries marked as failed",
      count: failed,
      icon: AlertTriangle,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
      countColor: "text-orange-600",
    },
  ];

  // KPI Cards
  const kpiStats = [
    {
      id: 1,
      value: Number(users.total || 0).toLocaleString("en-IN"),
      label: "Total registered users",
    },
    {
      id: 2,
      value: Number(orders.today || 0).toLocaleString("en-IN"),
      label: "Today's orders",
    },
    {
      id: 3,
      value: formatCurrency(revenue.total),
      label: "Total delivered order revenue",
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] space-y-5 text-[#1c2b22]">

      {/* Page Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-left -mt-7">
        <div>
          <h1 className="!text-[30px] font-semibold tracking-tight !mb-2 !text-[#14472b]">
            Operations Dashboard
          </h1>

          <p className="mt-0.5 text-[13.5px] font-medium text-[#64746a]">
            Real-time overview of your Aarogita operations
          </p>
        </div>

        <button
          onClick={fetchDashboardStats}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e3e8df] bg-white px-4 py-2.5 text-sm font-semibold text-[#18482c] hover:bg-[#f5f8f3]"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* Hero + Needs Attention */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">

        {/* Hero Delivery Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#18482c] p-6 text-white shadow-xs lg:col-span-8">

          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

            <div className="flex-1">
              <p className="text-[10.5px] font-semibold tracking-wider text-[#9ec0ac] uppercase">
                Today's delivery overview
              </p>

              <h2 className="mt-1 text-[28px] font-medium tracking-tight text-white">
                Delivery Operations
              </h2>

              <p className="mt-3 text-[13px] font-medium text-[#d5e5dc]">
                {completed} completed out of {totalStops} tracked active/completed jobs
              </p>

              <div className="mt-2.5 h-2 w-full max-w-md overflow-hidden rounded-full bg-[#38654b]">
                <div
                  className="h-full rounded-full bg-[#e6b938] transition-all duration-500"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex items-center sm:border-l sm:border-[#2d5d41] sm:pl-7 sm:pr-4">
              <div>
                <p className="text-[36px] leading-none font-bold tracking-tight text-white">
                  {completionPercentage}%
                </p>

                <p className="mt-1.5 text-[12.5px] font-medium text-[#b5d0c0]">
                  Completion rate
                </p>
              </div>
            </div>

          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#38654b] pt-5">

            <div>
              <p className="text-[25px] font-bold text-white">
                {completed}
              </p>
              <p className="text-[12px] text-[#b5d0c0]">
                Completed today
              </p>
            </div>

            <div>
              <p className="text-[25px] font-bold text-white">
                {inProgress}
              </p>
              <p className="text-[12px] text-[#b5d0c0]">
                Jobs in progress
              </p>
            </div>

          </div>
        </div>

        {/* Needs Attention */}
        <div className="rounded-2xl border border-[#e3e8df] bg-white p-5 shadow-2xs lg:col-span-4">

          <h2 className="text-[19px] font-medium tracking-tight text-left !text-[#14472b]">
            Needs attention
          </h2>

          <div className="mt-3 divide-y divide-[#eef2eb] text-left">

            {attentionItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-2 last:pb-1"
                >
                  <div className="flex items-center gap-3">

                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconBg} ${item.iconColor}`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[#18482c]">
                        {item.title}
                      </p>

                      <p className="truncate text-[11.5px] text-[#6d7d73]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className={`text-[14px] font-bold ${item.countColor}`}>
                    {item.count}
                  </span>

                </div>
              );
            })}

          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {kpiStats.map((stat) => (
          <div
            key={stat.id}
            className="rounded-2xl border border-[#e3e8df] bg-white px-6 py-5 shadow-2xs"
          >
            <p className="text-[28px] leading-tight font-bold tracking-tight text-[#14472b]">
              {stat.value}
            </p>

            <p className="mt-1 text-[13px] font-medium text-[#5e6e64]">
              {stat.label}
            </p>
          </div>
        ))}

      </div>

      {/* Additional Statistics */}
      <div className="rounded-2xl border border-[#e3e8df] bg-white px-6 py-5 shadow-2xs">

        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-medium tracking-tight text-left !text-[#14472b]">
            Delivery & Business Overview
          </h2>
        </div>

        <div className="mt-4 divide-y divide-[#eef2eb] border-t border-[#eef2eb]">

          <div className="grid grid-cols-1 items-center gap-2 py-4 sm:grid-cols-3">

            <div className="flex items-center gap-2.5 text-[14px] font-semibold text-[#18482c]">
              <Users className="h-4 w-4 text-[#5e6e64]" />
              Active delivery partners
            </div>

            <div className="text-[13px] text-[#5e6e64]">
              Verified and active partners
            </div>

            <div className="text-[15px] font-bold text-[#18482c] sm:text-right">
              {deliveryOverview.activePartners || 0}
            </div>

          </div>

          <div className="grid grid-cols-1 items-center gap-2 py-4 sm:grid-cols-3">

            <div className="flex items-center gap-2.5 text-[14px] font-semibold text-[#18482c]">
              <Clock className="h-4 w-4 text-[#5e6e64]" />
              Average delivery time
            </div>

            <div className="text-[13px] text-[#5e6e64]">
              Calculated from today's completed jobs
            </div>

            <div className="text-[15px] font-bold text-[#18482c] sm:text-right">
              {deliveryOverview.avgDeliveryTime || 0} minutes
            </div>

          </div>

          <div className="grid grid-cols-1 items-center gap-2 py-4 sm:grid-cols-3">

            <div className="flex items-center gap-2.5 text-[14px] font-semibold text-[#18482c]">
              <IndianRupee className="h-4 w-4 text-[#5e6e64]" />
              Active subscriptions
            </div>

            <div className="text-[13px] text-[#5e6e64]">
              Currently active customer plans
            </div>

            <div className="text-[15px] font-bold text-[#18482c] sm:text-right">
              {subscriptions.active || 0}
            </div>

          </div>

          <div className="grid grid-cols-1 items-center gap-2 py-4 sm:grid-cols-3">

            <div className="flex items-center gap-2.5 text-[14px] font-semibold text-[#18482c]">
              <Truck className="h-4 w-4 text-[#5e6e64]" />
              Jobs in progress
            </div>

            <div className="text-[13px] text-[#5e6e64]">
              Currently out for delivery
            </div>

            <div className="text-[15px] font-bold text-[#18482c] sm:text-right">
              {inProgress}
            </div>

          </div>

        </div>
      </div>

    </div>
  );
}
