
import React, { useState, useEffect, useMemo, useCallback } from "react";

import {
  Search,
  Users as UsersIcon,
  UserCheck,
  UserX,
  ShieldCheck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Ban,
  CheckCircle,
  X,
  Mail,
  Phone,
  Calendar,
  Clock,
  Wallet,
  ShoppingBag,
  CreditCard,
  AlertCircle,
  Loader2,
} from "lucide-react";

import usersService from "../../services/usersService";

const PAGE_LIMIT = 10;

// Error message
const getErrorMessage = (error) => {
  const data = error?.response?.data;

  return (
    data?.error?.message ||
    data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

// Date formatting
const formatDate = (date) => {
  if (!date) return "Never";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "Never";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// Currency formatting
const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

// User initials
const getInitials = (name = "User") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

// Status styles
const getStatusStyle = (status) => {
  switch (status) {
    case "ACTIVE":
      return "bg-green-50 text-green-700 border-green-200";

    case "SUSPENDED":
      return "bg-red-50 text-red-700 border-red-200";

    case "DEACTIVATED":
      return "bg-gray-100 text-gray-600 border-gray-200";

    case "PENDING_VERIFICATION":
      return "bg-amber-50 text-amber-700 border-amber-200";

    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};

// Role labels
const getRoleLabel = (role) => {
  const roles = {
    ADMIN: "Admin",
    SUPPORT: "Support",
    DELIVERY_PARTNER: "Delivery Partner",
    CUSTOMER: "Customer",
  };

  return roles[role] || role || "N/A";
};

// Normalize API response
const normalizeUsersResponse = (response, requestedPage) => {
  const root = response?.data ?? response;

  const userList = Array.isArray(root)
    ? root
    : Array.isArray(root?.users)
    ? root.users
    : Array.isArray(root?.data)
    ? root.data
    : [];

  const paginationData =
    response?.pagination ||
    root?.pagination ||
    response?.meta ||
    root?.meta ||
    null;

  return {
    users: userList,
    pagination: paginationData
      ? {
          page: Number(paginationData.page || requestedPage),
          limit: Number(paginationData.limit || PAGE_LIMIT),
          total: Number(paginationData.total || 0),
          totalPages: Number(paginationData.totalPages || 1),
          hasNext: Boolean(paginationData.hasNext),
          hasPrev: Boolean(paginationData.hasPrev),
        }
      : {
          page: requestedPage,
          limit: PAGE_LIMIT,
          total: userList.length,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
  };
};

const Users = () => {
  const [users, setUsers] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false,
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [updatingUserId, setUpdatingUserId] = useState(null);

  // Search debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch users
  const fetchUsers = useCallback(
    async (showRefresh = false, page = 1) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const params = {
          page,
          limit: PAGE_LIMIT,
          sortBy,
          sortOrder,
        };

        if (debouncedSearch) params.search = debouncedSearch;
        if (role) params.role = role;
        if (status) params.status = status;

        console.log("USERS API REQUEST:", params);

        const response = await usersService.getUsers(params);

        console.log("USERS API SUCCESS:", response);

        const result = normalizeUsersResponse(response, page);

        setUsers(result.users);
        setPagination(result.pagination);
      } catch (err) {
        console.error("USERS API STATUS:", err.response?.status);
        console.error("USERS API RESPONSE:", err.response?.data);
        console.error(
          "VALIDATION DETAILS:",
          err.response?.data?.error?.details
        );
        console.error("FULL USERS ERROR:", err);

        setError(getErrorMessage(err));
        setUsers([]);

        setPagination((previous) => ({
          ...previous,
          page: 1,
          total: 0,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        }));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [debouncedSearch, role, status, sortBy, sortOrder]
  );

  // Automatically fetch on filters change
  useEffect(() => {
    fetchUsers(false, 1);
  }, [fetchUsers]);

  // Page statistics
  const pageStats = useMemo(
    () => ({
      active: users.filter((user) => user.status === "ACTIVE").length,
      suspended: users.filter((user) => user.status === "SUSPENDED").length,
      deactivated: users.filter((user) => user.status === "DEACTIVATED").length,
    }),
    [users]
  );

  // View user details
  const handleViewDetails = async (user) => {
    setSelectedUser(user);
    setUserStats(null);
    setDetailsLoading(true);

    try {
      const [detailsResponse, statsResponse] = await Promise.all([
        usersService.getUserById(user.id),
        usersService.getUserStats(user.id),
      ]);

      const details = detailsResponse?.data ?? detailsResponse;
      const stats = statsResponse?.data ?? statsResponse;

      setSelectedUser(details?.user || details);
      setUserStats(stats?.stats || stats);
    } catch (err) {
      console.error("USER DETAILS ERROR:", err.response?.data || err);
      setUserStats(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Update user status
  const handleStatusChange = async (user) => {
    const isSuspended = user.status === "SUSPENDED";
    const nextStatus = isSuspended ? "ACTIVE" : "SUSPENDED";

    const confirmed = window.confirm(
      isSuspended
        ? `Are you sure you want to unblock ${user.name}?`
        : `Are you sure you want to block ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user.id);

      await usersService.updateUserStatus(
        user.id,
        nextStatus,
        isSuspended
          ? "Account activated by admin"
          : "Account suspended by admin"
      );

      await fetchUsers(true, pagination.page);

      if (selectedUser?.id === user.id) {
        setSelectedUser((previous) =>
          previous ? { ...previous, status: nextStatus } : previous
        );
      }
    } catch (err) {
      console.error("UPDATE USER STATUS ERROR:", err.response?.data || err);
      alert(getErrorMessage(err));
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Deactivate user
  const handleDeactivate = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user.id);

      await usersService.updateUserStatus(
        user.id,
        "DEACTIVATED",
        "Account deactivated by admin"
      );

      await fetchUsers(true, pagination.page);

      if (selectedUser?.id === user.id) {
        setSelectedUser((previous) =>
          previous ? { ...previous, status: "DEACTIVATED" } : previous
        );
      }
    } catch (err) {
      console.error("DEACTIVATE USER ERROR:", err.response?.data || err);
      alert(getErrorMessage(err));
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Pagination
  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    fetchUsers(false, nextPage);
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setRole("");
    setStatus("");
    setSortBy("createdAt");
    setSortOrder("desc");
  };

  const hasFilters = Boolean(search || role || status);

  return (
    <div className="min-h-screen bg-[#fcfaf4] p-2 sm:p-2 lg:p-4">
      <div className="mx-auto max-w-[1600px] space-y-6">

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
           

            <h1 className="text-2xl font-bold text-left  !text-[#173f2b] !mb-2 !text-3xl">
              Users Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage registered users, accounts and access permissions.
            </p>
          </div>

          <button
            onClick={() => fetchUsers(true, pagination.page)}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dce6dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#1b462e] shadow-sm transition hover:bg-[#f3f8f2] disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Registered Users"
            value={pagination.total}
            subtitle="Matching users"
            icon={UsersIcon}
            iconBg="bg-green-100"
            iconColor="text-green-800"
          />

          <StatCard
            title="Active on Current Page"
            value={pageStats.active}
            subtitle="Active accounts"
            icon={UserCheck}
            iconBg="bg-emerald-100"
            iconColor="text-emerald-700"
          />

          <StatCard
            title="Suspended on Current Page"
            value={pageStats.suspended}
            subtitle="Blocked accounts"
            icon={UserX}
            iconBg="bg-red-100"
            iconColor="text-red-700"
          />

          <StatCard
            title="Deactivated on Current Page"
            value={pageStats.deactivated}
            subtitle="Deactivated accounts"
            icon={ShieldCheck}
            iconBg="bg-amber-100"
            iconColor="text-amber-700"
          />
        </div>

        {/* Users Section */}
        <div className="overflow-hidden rounded-2xl border border-[#e8e7dc] bg-white shadow-sm">

          {/* Search and filters */}
          <div className="border-b border-gray-100 p-4 sm:p-5">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-left !text-[#173f2b]">
                  All Users
                </h2>

                <p className="text-xs text-gray-500">
                  Search, filter and manage user accounts.
                </p>
              </div>

              <span className="text-sm text-gray-500">
                {pagination.total.toLocaleString("en-IN")} users found
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="w-full rounded-xl border border-gray-200 bg-[#fcfcf9] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#2e6445] focus:ring-2 focus:ring-[#2e6445]/10"
                />
              </div>

              {/* Role */}
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="rounded-xl border border-gray-200 bg-[#fcfcf9] px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#2e6445]"
              >
                <option value="">All Roles</option>
                <option value="CUSTOMER">Customer</option>
                <option value="ADMIN">Admin</option>
                <option value="SUPPORT">Support</option>
                <option value="DELIVERY_PARTNER">Delivery Partner</option>
              </select>

              {/* Status */}
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-xl border border-gray-200 bg-[#fcfcf9] px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#2e6445]"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="DEACTIVATED">Deactivated</option>
                <option value="PENDING_VERIFICATION">
                  Pending Verification
                </option>
              </select>

              {/* Sorting */}
              <select
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split(":");
                  setSortBy(field);
                  setSortOrder(order);
                }}
                className="rounded-xl border border-gray-200 bg-[#fcfcf9] px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#2e6445]"
              >
                <option value="createdAt:desc">Newest First</option>
                <option value="createdAt:asc">Oldest First</option>
                <option value="name:asc">Name A-Z</option>
                <option value="name:desc">Name Z-A</option>
                <option value="lastLoginAt:desc">Recent Login</option>
                <option value="email:asc">Email A-Z</option>
              </select>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2e6445] hover:underline"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="m-4 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} />

              <span>{error}</span>

              <button
                onClick={() => fetchUsers(true, pagination.page)}
                className="ml-auto font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-[#f7f8f3]">
                <tr className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Last Login</th>
                  <th className="px-5 py-4">Joined</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <Loader2
                        className="mx-auto animate-spin text-[#2e6445]"
                        size={30}
                      />

                      <p className="mt-3 text-sm text-gray-500">
                        Loading users...
                      </p>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <UsersIcon
                        size={38}
                        className="mx-auto text-gray-300"
                      />

                      <p className="mt-3 font-semibold text-gray-600">
                        No users found
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        {error
                          ? "Unable to load users. Please retry."
                          : "Try changing your search or filters."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr
                      key={user.id}
                      className="transition hover:bg-[#fbfcf8]"
                    >

                      {/* User */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {user.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={user.name || "User"}
                              className="h-10 w-10 rounded-full border border-gray-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f0e5] text-sm font-bold text-[#1b462e]">
                              {getInitials(user.name)}
                            </div>
                          )}

                          <div>
                            <p className="font-semibold text-gray-800">
                              {user.name || "Unnamed User"}
                            </p>

                            <p className="max-w-[180px] truncate text-xs text-gray-400">
                              ID: {user.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">
                          {user.email || "No email"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {user.phone || "No phone"}
                        </p>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                          {getRoleLabel(user.role)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                            user.status
                          )}`}
                        >
                          {(user.status || "UNKNOWN").replaceAll("_", " ")}
                        </span>
                      </td>

                      {/* Last Login */}
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDateTime(user.lastLoginAt)}
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(user.createdAt)}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleViewDetails(user)}
                            title="View details"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:border-[#2e6445] hover:bg-green-50 hover:text-[#1b462e]"
                          >
                            <Eye size={16} />
                          </button>

                          {user.status !== "DEACTIVATED" && (
                            <button
                              onClick={() => handleStatusChange(user)}
                              disabled={updatingUserId === user.id}
                              title={
                                user.status === "SUSPENDED"
                                  ? "Unblock user"
                                  : "Block user"
                              }
                              className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                                user.status === "SUSPENDED"
                                  ? "border-green-200 text-green-700 hover:bg-green-50"
                                  : "border-red-200 text-red-600 hover:bg-red-50"
                              }`}
                            >
                              {updatingUserId === user.id ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : user.status === "SUSPENDED" ? (
                                <CheckCircle size={16} />
                              ) : (
                                <Ban size={16} />
                              )}
                            </button>
                          )}

                          {user.status !== "DEACTIVATED" &&
                            user.status !== "SUSPENDED" && (
                              <button
                                onClick={() => handleDeactivate(user)}
                                disabled={updatingUserId === user.id}
                                title="Deactivate user"
                                className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-gray-100 disabled:opacity-50"
                              >
                                <UserX size={16} />
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && users.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-500">
                Showing{" "}
                <span className="font-semibold text-gray-700">
                  {(pagination.page - 1) * pagination.limit + 1}
                </span>
                {" - "}
                <span className="font-semibold text-gray-700">
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-700">
                  {pagination.total}
                </span>{" "}
                users
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => changePage(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-3 text-sm font-medium text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  onClick={() => changePage(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-5"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-left !text-[#173f2b]">
                  User Details
                </h2>

                <p className="text-xs text-gray-400">
                  Account information and statistics
                </p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">

              {/* Profile */}
              <div className="flex flex-col gap-4 rounded-xl text-left bg-[#f5f8f2] p-4 sm:flex-row sm:items-center">
                {selectedUser.avatarUrl ? (
                  <img
                    src={selectedUser.avatarUrl}
                    alt={selectedUser.name || "User"}
                    className="h-16 w-16 rounded-full border-2 border-white object-cover shadow-sm"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center text-left justify-center rounded-full bg-[#dcebd9] text-xl font-bold text-[#1b462e]">
                    {getInitials(selectedUser.name)}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-gray-800">
                    {selectedUser.name || "Unnamed User"}
                  </h3>

                  <p className="break-all text-sm text-gray-500">
                    {selectedUser.email || "No email registered"}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1b462e]">
                      {getRoleLabel(selectedUser.role)}
                    </span>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        selectedUser.status
                      )}`}
                    >
                      {(selectedUser.status || "UNKNOWN").replaceAll("_", " ")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div>
                <h3 className="mb-3 font-bold text-gray-800">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <InfoItem
                    icon={Mail}
                    label="Email"
                    value={selectedUser.email}
                  />

                  <InfoItem
                    icon={Phone}
                    label="Phone"
                    value={selectedUser.phone}
                  />

                  <InfoItem
                    icon={Calendar}
                    label="Registered On"
                    value={formatDate(selectedUser.createdAt)}
                  />

                  <InfoItem
                    icon={Clock}
                    label="Last Login"
                    value={formatDateTime(selectedUser.lastLoginAt)}
                  />

                  <InfoItem
                    icon={ShieldCheck}
                    label="Email Verified"
                    value={
                      selectedUser.emailVerifiedAt
                        ? formatDate(selectedUser.emailVerifiedAt)
                        : "Not verified"
                    }
                  />

                  <InfoItem
                    icon={ShieldCheck}
                    label="Phone Verified"
                    value={
                      selectedUser.phoneVerifiedAt
                        ? formatDate(selectedUser.phoneVerifiedAt)
                        : "Not verified"
                    }
                  />
                </div>
              </div>

              {/* Statistics */}
              <div>
                <h3 className="mb-3 font-bold text-gray-800">
                  Account Statistics
                </h3>

                {detailsLoading ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-gray-50 py-8 text-sm text-gray-500">
                    <Loader2 size={18} className="animate-spin" />
                    Loading user statistics...
                  </div>
                ) : userStats ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <InfoStat
                      icon={ShoppingBag}
                      label="Total Orders"
                      value={
                        userStats.ordersCount ??
                        userStats.totalOrders ??
                        userStats.orders?.total ??
                        0
                      }
                    />

                    <InfoStat
                      icon={CreditCard}
                      label="Subscriptions"
                      value={
                        userStats.subscriptionsCount ??
                        userStats.totalSubscriptions ??
                        userStats.subscriptions?.total ??
                        0
                      }
                    />

                    <InfoStat
                      icon={Wallet}
                      label="Wallet Balance"
                      value={formatCurrency(
                        userStats.walletBalance ??
                        userStats.wallet?.balance ??
                        0
                      )}
                    />
                  </div>
                ) : (
                  <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
                    Statistics are currently unavailable for this user.
                  </p>
                )}
              </div>

              {/* Modal Actions */}
              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                {selectedUser.status !== "DEACTIVATED" && (
                  <button
                    onClick={() => handleStatusChange(selectedUser)}
                    disabled={updatingUserId === selectedUser.id}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${
                      selectedUser.status === "SUSPENDED"
                        ? "bg-green-700 text-white hover:bg-green-800"
                        : "bg-red-600 text-white hover:bg-red-700"
                    }`}
                  >
                    {selectedUser.status === "SUSPENDED"
                      ? "Unblock User"
                      : "Block User"}
                  </button>
                )}

                <button
                  onClick={() => setSelectedUser(null)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Statistics Card
const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
  iconColor,
}) => (
  <div className="rounded-2xl border border-[#e8e7dc] bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <h3 className="mt-2 text-3xl font-bold text-[#173f2b]">
          {Number(value || 0).toLocaleString("en-IN")}
        </h3>

        <p className="mt-1 text-xs text-gray-400">{subtitle}</p>
      </div>

      <div className={`rounded-xl p-3 ${iconBg}`}>
        <Icon size={22} className={iconColor} />
      </div>
    </div>
  </div>
);

// Information Item
const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-100 p-3">
    <div className="rounded-lg bg-[#eef5eb] p-2 text-[#2e6445]">
      <Icon size={16} />
    </div>

    <div className="min-w-0">
      <p className="text-xs text-gray-400">{label}</p>

      <p className="mt-1 break-words text-sm font-semibold text-gray-700">
        {value || "N/A"}
      </p>
    </div>
  </div>
);

// Information Statistics
const InfoStat = ({ icon: Icon, label, value }) => (
  <div className="rounded-xl border border-gray-100 p-4">
    <Icon size={20} className="text-[#2e6445]" />

    <p className="mt-3 text-xs text-gray-500">{label}</p>

    <p className="mt-1 text-xl font-bold text-[#173f2b]">
      {value}
    </p>
  </div>
);

export default Users;
