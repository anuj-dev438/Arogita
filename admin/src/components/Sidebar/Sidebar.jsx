
import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  ShoppingBag,
  Calendar,
  Truck,
  Package,
  Users,
  Wallet,
  ShieldCheck,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
   MessageCircleWarning,
} from "lucide-react";

import { getCurrentUser } from "../../services/authService";

const navItems = [
  { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: Home },
  { id: "orders", label: "Orders", path: "/orders", icon: ShoppingBag },
  { id: "subscriptions", label: "Subscriptions", path: "/subscriptions", icon: Calendar },
  { id: "deliveries", label: "Deliveries", path: "/deliveries", icon: Truck },
  { id: "products", label: "Products & stock", path: "/products", icon: Package },

  { id: "users", label: "Users Management", path: "/users", icon: Users },
  { id: "customers", label: "Customers & support", path: "/customers", icon: MessageCircleWarning },

  { id: "wallet", label: "Wallet & refunds", path: "/wallet", icon: Wallet },
  { id: "staff", label: "Staff & roles", path: "/staff", icon: ShieldCheck },
  { id: "settings", label: "Settings", path: "/settings", icon: Settings },
];

const getInitials = (name = "") => {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "AD";
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchAdmin = async () => {
      try {
        const user = await getCurrentUser();

        if (active) {
          setAdmin(user);
        }
      } catch (error) {
        console.error("Admin profile error:", error);

        // Use cached user only as a display fallback
        if (active) {
          try {
            const cachedUser = JSON.parse(
              localStorage.getItem("user") || "null"
            );

            if (cachedUser?.role === "ADMIN") {
              setAdmin(cachedUser);
            }
          } catch {
            setAdmin(null);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchAdmin();

    return () => {
      active = false;
    };
  }, []);

  const adminName =
    admin?.name ||
    admin?.fullName ||
    [admin?.firstName, admin?.lastName].filter(Boolean).join(" ") ||
    admin?.email ||
    "Admin";

  const adminRole = admin?.role
    ? admin.role.replace(/_/g, " ")
    : "ANUJ";

  const initials = getInitials(adminName);

  return (
    <aside
      className={`flex h-screen shrink-0 flex-col overflow-hidden border-r border-[#e5e9e2] bg-[#fafbf7] py-4 text-[#233329] transition-all duration-300 ${
        collapsed ? "w-[76px] px-2" : "w-66 px-3"
      }`}
    >
      {/* Scrollable Top Section */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">

        {/* Brand Header */}
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "gap-2 px-1 -translate-y-2"
          }`}
        >
          <img
            src="/Images/log.png"
            alt="Aarogita Logo"
            className="h-16 w-16 shrink-0 rounded-full object-contain"
          />

          {!collapsed && (
            <div className="flex flex-col justify-center text-left leading-tight">
              <h1 className="!mb-0 !text-[25px] font-bold tracking-tight !text-[#14472b]">
                Aarogita
              </h1>

              <p className="!mb-5 text-[12px] font-medium text-[#5f6f65]">
                Admin workspace
              </p>
            </div>
          )}
        </div>

        {/* Collapse Toggle */}
        <div
          className={`flex px-1 ${
            collapsed ? "justify-center" : "justify-end"
          }`}
        >
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#68786d] transition hover:bg-[#e7f0eb] hover:text-[#195334]"
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
        </div>

        <div className="mx-2 mb-2 border-t border-[#e6ebe3]" />

        {/* Navigation Links */}
        <nav className="space-y-1 pb-3">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === "/"}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `relative flex w-full items-center rounded-xl py-2.5 transition-all duration-200 ${
                    collapsed
                      ? "justify-center px-2"
                      : "gap-3.5 px-3.5"
                  } ${
                    isActive
                      ? "bg-[#e7f0eb] font-semibold text-[#13462a]"
                      : "font-medium text-[#4a5a50] hover:bg-[#eff4ef] hover:text-[#1d2c23]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-1.5 left-0 top-1.5 w-[3.5px] rounded-r-full bg-[#2f7a52]" />
                    )}

                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive
                          ? "text-[#1b5e3a]"
                          : "text-[#6b7a70]"
                      }`}
                      strokeWidth={1.85}
                    />

                    {!collapsed && (
                      <span className="truncate text-[14.5px]">
                        {item.label}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Admin Profile */}
      <div className="shrink-0 px-1 pb-1 pt-3">
        <div className="mb-3 border-t border-[#e6ebe3]" />

        <div
          className={`rounded-2xl border border-[#e4eae3] bg-white shadow-sm ${
            collapsed ? "flex justify-center p-2" : "p-3"
          }`}
        >
          <div
            className={`flex items-center ${
              collapsed ? "justify-center" : "gap-3"
            }`}
          >
            {/* Dynamic Avatar */}
            <div className="relative shrink-0">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e7f0eb] text-[15px] font-bold text-[#195334]">
                {loading ? "..." : initials}
              </div>

              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#35a66a]" />
            </div>

            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-[#1d2b22]">
                    {loading ? "Loading..." : adminName}
                  </p>

                  <div className="mt-1 flex items-center gap-1.5">
                    <ShieldCheck
                      size={12}
                      className="text-[#39815a]"
                    />

                    <span className="truncate text-[11px] font-medium capitalize text-[#718078]">
                      {loading ? "Please wait" : adminRole}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  title="Profile options"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#77847a] transition hover:bg-[#eff4ef] hover:text-[#195334]"
                >
                  <MoreVertical size={18} />
                </button>
              </>
            )}
          </div>

          {!collapsed && (
            <div className="mt-3 flex items-center justify-between border-t border-[#edf0eb] pt-2.5">
              <span className="text-[10px] font-medium tracking-wide text-[#89958c]">
                AAROGITA WORKSPACE
              </span>

              <span className="rounded-md bg-[#edf5ef] px-2 py-1 text-[10px] font-semibold text-[#34764e]">
                ADMIN
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}