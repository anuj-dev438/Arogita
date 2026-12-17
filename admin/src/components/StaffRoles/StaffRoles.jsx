
import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Search, ListFilter, Plus,Truck } from "lucide-react";
import InviteStaff from "../InviteStaff/InviteStaff";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";

const extractUsers = (response) => {
  const root = response?.data;

  // Handle common API response structures
  const data = root?.data ?? root;

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.staff)) return data.staff;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.results)) return data.results;

  return [];
};

const formatLastActive = (date) => {
  if (!date) return "-";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "-";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StaffRoles = ({ onEditAccess, onInviteStaff }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("staff_members");
  const [selectedIds, setSelectedIds] = useState([]);

  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showInviteStaff, setShowInviteStaff] = useState(false);
  const navigate=useNavigate();

  // Fetch ADMIN and SUPPORT staff
  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const requests = [
        {
          role: "ADMIN",
          request: api.get("/users", {
            params: { role: "ADMIN", limit: 100 },
          }),
        },
        {
          role: "SUPPORT",
          request: api.get("/users", {
            params: { role: "SUPPORT", limit: 100 },
          }),
        },
      ];

      const results = await Promise.allSettled(
        requests.map((item) => item.request)
      );

      const combined = [];
      const failedRoles = [];

      results.forEach((result, index) => {
        const role = requests[index].role;

        if (result.status === "fulfilled") {
          console.log(`${role} users response:`, result.value.data);
          combined.push(...extractUsers(result.value));
        } else {
          console.error(
            `${role} users API failed:`,
            result.reason?.response?.data || result.reason
          );

          failedRoles.push(role);
        }
      });

      // If both requests fail, show the API error
      if (failedRoles.length === requests.length) {
        throw new Error(
          "Unable to load staff. Both ADMIN and SUPPORT API requests failed. Check backend validation."
        );
      }

      // Remove duplicate users
      const uniqueUsers = [
        ...new Map(
          combined
            .filter((member) => member?.id)
            .map((member) => [member.id, member])
        ).values(),
      ];

      const members = uniqueUsers.map((member) => ({
        ...member,

        scope:
          member.scope ||
          (member.role === "ADMIN" ? "Full Access" : "Support"),

        lastActive:
          member.lastActive ||
          formatLastActive(member.lastLoginAt),
      }));

      setStaffList(members);

      // Display partial API failure without discarding successful results
      if (failedRoles.length > 0) {
        setError(
          `${failedRoles.join(" and ")} staff could not be loaded. Showing available staff.`
        );
      }
    } catch (err) {
      console.error("Staff API Error:", err);

      setStaffList([]);

      setError(
        err.response?.data?.error?.message ||
          err.response?.data?.message ||
          err.message ||
          "Unable to load staff members."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  // Status badge styling
  const getStatusBadgeStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-[#E5F2E8] text-[#1D4E35]";

      case "invited":
        return "bg-[#F3F2EC] text-[#4E594C]";

      case "suspended":
        return "bg-[#FBEAEA] text-[#B83232]";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Search and filter
  const filteredStaff = useMemo(() => {
    return staffList.filter((member) => {
      const search = searchQuery.trim().toLowerCase();

      const matchesSearch =
        (member.name || "").toLowerCase().includes(search) ||
        (member.email || "").toLowerCase().includes(search) ||
        (member.role || "").toLowerCase().includes(search) ||
        (member.scope || "").toLowerCase().includes(search);

      const status = (member.status || "").toLowerCase();

      const matchesTab =
        activeTab === "staff_members" ||
        status === activeTab.toLowerCase();

      return matchesSearch && matchesTab;
    });
  }, [staffList, searchQuery, activeTab]);

  // Statistics
  const staffStats = useMemo(
    () => [
      {
        id: 1,
        label: "Total staff",
        count: staffList.length,
      },
      {
        id: 2,
        label: "Active staff",
        count: staffList.filter(
          (member) => member.status?.toLowerCase() === "active"
        ).length,
      },
      {
        id: 3,
        label: "Invited staff",
        count: staffList.filter(
          (member) => member.status?.toLowerCase() === "invited"
        ).length,
      },
    ],
    [staffList]
  );

  // Select all visible staff without clearing other selections
  const handleSelectAll = (e) => {
    const visibleIds = filteredStaff.map((member) => member.id);

    if (e.target.checked) {
      setSelectedIds((prev) => [
        ...new Set([...prev, ...visibleIds]),
      ]);
    } else {
      setSelectedIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    }
  };

  // Select individual staff
  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  // Invite staff
  const handleInviteSubmit = async (formData) => {
    if (!onInviteStaff) {
      throw new Error(
        "Staff invitation API is not connected. Please configure the backend invitation endpoint."
      );
    }

    try {
      await onInviteStaff(formData);
      setShowInviteStaff(false);
      await fetchStaff();
    } catch (err) {
      console.error("Staff invitation error:", err);
      throw err;
    }
  };

  return (
    <>
      {showInviteStaff ? (
        <InviteStaff
          onClose={() => setShowInviteStaff(false)}
          onSubmit={handleInviteSubmit}
        />
      ) : (
        <div className="min-h-screen bg-[#FCFBF7] mb-4 font-sans text-[#1B4332]">
          <div className="max-w-7xl mx-auto">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7 -mt-7 text-left">
              <div>
                <h1 className="!text-3xl font-medium tracking-tight !mb-1 !text-[#1A4331]">
                  Staff &amp; roles
                </h1>

                <p className="text-sm text-[#6B7267] mt-1">
                  Control staff access to operations, support and finance.
                </p>
              </div>

             
<div className="flex items-center gap-3 flex-wrap">
  <button
    type="button"
    onClick={() => navigate("/delivery-partners")}
    className="inline-flex items-center gap-2 border border-[#1B4332] text-[#1B4332] hover:bg-[#EAF1EB] text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
  >
    <Truck className="w-4 h-4" />
    Delivery Partners
  </button>

  <button
    type="button"
    onClick={() => setShowInviteStaff(true)}
    className="inline-flex items-center gap-1.5 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
  >
    <Plus className="w-4 h-4" />
    Invite Staff
  </button>
</div>
</div>


            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-7">
              {staffStats.map((stat) => (
                <div
                  key={stat.id}
                  className="bg-white border border-[#E6E4DC] rounded-xl p-5 shadow-sm"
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
                  placeholder="Search staff by name or email"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-10 pr-4 py-2 text-sm text-[#1A4331] placeholder-[#8C9288] focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <button
                type="button"
                title="Filter"
                className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] p-2.5 rounded-lg"
              >
                <ListFilter className="w-4 h-4" />
              </button>
            </div>

            {/* Status Tabs */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {[
                { id: "staff_members", label: "All staff" },
                { id: "active", label: "Active" },
                { id: "invited", label: "Invited" },
                { id: "suspended", label: "Suspended" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? "bg-[#1B4332] text-white"
                      : "bg-white border border-[#E2E0D8] text-[#1A4331]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Staff Directory */}
            <h2 className="text-lg font-medium text-left !text-[#1A4331] mb-3">
              Staff directory
            </h2>

            <div className="bg-white border border-[#E6E4DC] rounded-xl overflow-hidden shadow-sm">

              {loading ? (
                <div className="py-12 text-center text-sm text-[#6B7267]">
                  Loading staff members...
                </div>
              ) : (
                <>
                  {error && (
                    <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <p className="text-sm text-amber-800">{error}</p>

                      <button
                        type="button"
                        onClick={fetchStaff}
                        className="bg-[#1B4332] text-white px-4 py-2 rounded-lg text-sm"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F5F4EE] border-b border-[#E6E4DC] text-xs font-medium text-[#5C635A]">
                          <th className="py-3.5 pl-4 pr-2 w-10">
                            <input
                              type="checkbox"
                              checked={
                                filteredStaff.length > 0 &&
                                filteredStaff.every((member) =>
                                  selectedIds.includes(member.id)
                                )
                              }
                              onChange={handleSelectAll}
                            />
                          </th>

                          <th className="py-3.5 px-4">Name / Email</th>
                          <th className="py-3.5 px-4">Role</th>
                          <th className="py-3.5 px-4">Scope</th>
                          <th className="py-3.5 px-4">Last active</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-4 text-right"></th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-[#EFECE4] text-sm">
                        {filteredStaff.map((member) => (
                          <tr
                            key={member.id}
                            className="hover:bg-[#FAF9F5] transition-colors"
                          >
                            <td className="py-4 pl-4 pr-2">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(member.id)}
                                onChange={() => handleSelectRow(member.id)}
                              />
                            </td>

                            <td className="py-4 px-4">
                              <div className="font-semibold text-[#1A4331] text-xs">
                                {member.name || "-"}
                              </div>

                              <div className="text-xs text-[#6B7267] mt-0.5">
                                {member.email || "-"}
                              </div>
                            </td>

                            <td className="py-4 px-4 text-xs">
                              {member.role || "-"}
                            </td>

                            <td className="py-4 px-4 text-xs">
                              {member.scope || "-"}
                            </td>

                            <td className="py-4 px-4 text-xs">
                              {member.lastActive || "-"}
                            </td>

                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(
                                  member.status
                                )}`}
                              >
                                {member.status || "Unknown"}
                              </span>
                            </td>

                            <td className="py-4 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => onEditAccess?.(member.id)}
                                className="text-xs font-semibold text-[#1A4331] hover:underline"
                              >
                                Edit access
                              </button>
                            </td>
                          </tr>
                        ))}

                        {filteredStaff.length === 0 && (
                          <tr>
                            <td
                              colSpan="7"
                              className="py-8 text-center text-xs text-[#6B7267]"
                            >
                              No matching staff members found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="px-4 py-3 border-t border-[#EFECE4] bg-white text-xs text-[#6B7267]">
                    Showing {filteredStaff.length} records
                    {selectedIds.length > 0 &&
                      ` · ${selectedIds.length} selected`}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StaffRoles;
