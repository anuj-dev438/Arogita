
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ShoppingBag,
  Bell,
  Truck,
  ChevronDown,
} from 'lucide-react';

const Navbar = () => {
  const navClass = ({ isActive }) =>
    `relative whitespace-nowrap px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-white/15 text-[#f5df62] shadow-inner'
        : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <nav className="sticky top-0 z-50 w-full bg-[#1b462d] shadow-lg shadow-black/10">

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

            {/* Navigation Links */}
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
              aria-label="Notifications"
              className={({ isActive }) =>
                `relative p-2.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-white/15 text-[#f5df62]'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Bell size={21} strokeWidth={1.9} />
            </NavLink>

            {/* Divider */}
            <div className="hidden sm:block h-9 w-px bg-white/20" />

            {/* Profile */}
            <NavLink
              to="/"
              aria-label="User Profile"
              className="flex items-center gap-2.5 group"
            >
              <div className="w-10 h-10 rounded-full bg-[#f5dfd0] border-2 border-white/30 text-[#1b462d] font-bold text-sm flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                RK
              </div>

              <div className="hidden md:block leading-tight">
                <p className="text-sm font-semibold text-white">
                  Ravi Kumar
                </p>
                <p className="text-[11px] text-white/65 mt-1">
                  Delivery Partner
                </p>
              </div>

              <ChevronDown
                size={15}
                className="hidden md:block text-white/70"
              />
            </NavLink>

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
