
import React, { useEffect, useState, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Bell,
  ChevronDown,
  LogOut,
  User,
} from 'lucide-react';

import { authAPI } from '../../services/api';
import { getProfile } from '../../services/deliveryService';
import { notificationService } from '../../services/notificationService';

const getInitials = (name) => {
  if (!name) return 'DP';

  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const Navbar = () => {
  const navigate = useNavigate();

  const [partnerName, setPartnerName] = useState('Delivery Partner');
  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch delivery partner profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await getProfile();

        const name = res?.data?.personalDetails?.fullName;

        if (name) {
          setPartnerName(name);
        }
      } catch (error) {
        console.error('Profile fetch failed:', error);
      }
    };

    fetchProfile();
  }, []);

  // Fetch unread notification count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await notificationService.getUnreadCount();

      // Handle common API response structures
      const data = res?.data?.data ?? res?.data ?? res;

      const count = Number(
        data?.unreadCount ??
        data?.count ??
        (typeof data === 'number' ? data : 0)
      );

      setUnreadCount(
        Number.isFinite(count) ? count : 0
      );
    } catch (error) {
      console.error('Unread notification count failed:', error);
    }
  }, []);

  // Initial fetch + automatic refresh
  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    // Refresh when user returns to browser tab
    const handleFocus = () => {
      fetchUnreadCount();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchUnreadCount]);

  // Logout
  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setMenuOpen(false);
      navigate('/login');
    }
  };

  const initials = getInitials(partnerName);

  const navClass = ({ isActive }) =>
    `relative whitespace-nowrap px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-white/15 text-[#f5df62] shadow-inner'
        : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <nav className="sticky top-0 z-50 w-full bg-[#2E6445] shadow-lg shadow-black/10">

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">

        <div className="min-h-[76px] flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-4 sm:gap-8">

            <NavLink
              to="/"
              className="bg-white rounded-xl px-3 py-2 flex items-center justify-center shadow-sm hover:shadow-md transition-shadow shrink-0"
            >
              <img
                src="/Images/log.png"
                alt="Aarogita Natural Dairy"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </NavLink>

            {/* Desktop Navigation */}
            <div className="hidden sm:flex items-center gap-2">

              <NavLink to="/Today-Delivery" className={navClass}>
                Today's deliveries
              </NavLink>

              <NavLink to="/" end className={navClass}>
                My profile
              </NavLink>

            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3 sm:gap-5">

            {/* Deliveries */}
            <NavLink
              to="/deliveries"
              aria-label="Deliveries"
              className={({ isActive }) =>
                `relative p-2.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-white/15 text-[#f5df62]'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <ShoppingBag size={21} strokeWidth={1.9} />
            </NavLink>

            {/* Notifications */}
            <NavLink
              to="/notifications"
              aria-label={`Notifications${
                unreadCount > 0 ? `, ${unreadCount} unread` : ''
              }`}
              onClick={() => {
                // Refresh count when notification page is opened
                fetchUnreadCount();
              }}
              className={({ isActive }) =>
                `relative p-2.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-white/15 text-[#f5df62]'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Bell size={21} strokeWidth={1.9} />

              {/* Unread Count Badge */}
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-red-500 border-2 border-[#2E6445] text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </NavLink>

            {/* Divider */}
            <div className="hidden sm:block h-9 w-px bg-white/20" />

            {/* Profile & Logout */}
            <div className="relative flex items-center gap-2">

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="User Profile"
                className="flex items-center gap-2.5 group cursor-pointer text-left"
              >
                <div className="w-10 h-10 rounded-full bg-[#f5dfd0] border-2 border-white/30 text-[#1b462d] font-bold text-sm flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  {initials}
                </div>

                <div className="hidden md:block leading-tight">
                  <p className="text-sm font-semibold text-white">
                    {partnerName}
                  </p>

                  <p className="text-[11px] text-white/75 mt-1">
                    Delivery Partner
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className="hidden md:block text-white/70"
                />
              </button>

              {/* Profile Dropdown */}
              {menuOpen && (
                <div className="absolute right-0 top-13 w-44 bg-white rounded-xl shadow-lg border border-gray-200 py-1.5 z-50">

                  <NavLink
                    to="/"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1e2532] hover:bg-gray-50"
                  >
                    <User size={14} className="text-[#1b462d]" />
                    <span>My profile</span>
                  </NavLink>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer text-left"
                  >
                    <LogOut size={14} />
                    <span>Logout</span>
                  </button>

                </div>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="sm:hidden flex items-center gap-2 pb-3 overflow-x-auto">

          <NavLink to="/Today-Delivery" className={navClass}>
            Today's deliveries
          </NavLink>

          <NavLink to="/" end className={navClass}>
            My profile
          </NavLink>

        </div>

      </div>
    </nav>
  );
};

export default Navbar;
