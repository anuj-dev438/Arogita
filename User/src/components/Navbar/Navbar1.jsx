
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ShoppingBag, Bell, Menu, X } from "lucide-react";

const AVATAR_STORAGE_KEY = "aarogita_profile_avatar";

const NAV_LINKS = [
  { name: "Home", path: "/dashboard" },
  { name: "Shop", path: "/shop" },
  { name: "Plans", path: "/plans1" },
  { name: "Deliveries", path: "/deliveries" },
  { name: "Wallet", path: "/wallet" },
  { name: "Profile", path: "/profile" },
];

export default function Navbar1({ cartCount = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [imageError, setImageError] = useState(false);

  // Load name and profile picture
  useEffect(() => {
    const loadProfileData = () => {
      const savedName = localStorage.getItem("userName");
      const savedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY);

      if (savedName) {
        setUserName(savedName);
      }

      setAvatarUrl(savedAvatar || "");
      setImageError(false);
    };

    loadProfileData();

    // Same-tab avatar updates
    window.addEventListener(
      "aarogita-avatar-updated",
      loadProfileData
    );

    // Other-tab localStorage updates
    window.addEventListener("storage", loadProfileData);

    return () => {
      window.removeEventListener(
        "aarogita-avatar-updated",
        loadProfileData
      );

      window.removeEventListener("storage", loadProfileData);
    };
  }, []);

  const userInitials = userName
    ? userName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("")
    : "U";

  const handleNavigation = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="bg-[#1b462e] text-white sticky top-0 z-50 shadow-sm">

      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[74px] flex items-center justify-between">

        {/* Logo and Navigation */}
        <div className="flex items-center gap-8 lg:gap-12">

          <button
            onClick={() => handleNavigation("/")}
            className="bg-white rounded-xl px-3 py-1.5 flex items-center justify-center shadow-xs shrink-0"
          >
            <img
              src="/Images/logo2.png"
              alt="Arogita Natural Dairy"
              className="h-11 w-auto object-contain"
            />
          </button>

          {/* Desktop Navigation */}
          <ul className="hidden md:flex items-center gap-4 lg:gap-7">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;

              return (
                <li key={link.name}>
                  <button
                    onClick={() => handleNavigation(link.path)}
                    className={`px-4 py-2 rounded-full text-[13.5px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#2c5d41] text-[#facc15]"
                        : "text-white/95 hover:text-[#facc15] hover:bg-white/5"
                    }`}
                  >
                    {link.name}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-5 sm:gap-6">

          {/* Shopping Bag */}
          <button
            aria-label="Shopping Bag"
            onClick={() => handleNavigation("/basket")}
            className="relative text-white/90 hover:text-white cursor-pointer"
          >
            <ShoppingBag size={20} strokeWidth={1.8} />

            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#facc15] text-[#1b462e] text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {/* Notifications */}
          <button
            aria-label="Notifications"
            onClick={() => handleNavigation("/Notification")}
            className="relative text-white/90 hover:text-white cursor-pointer"
          >
            <Bell size={20} strokeWidth={1.8} />
          </button>

          {/* Profile Avatar */}
          <button
            onClick={() => handleNavigation("/profile")}
            title={userName || "Profile"}
            aria-label="Open Profile"
            className="w-9 h-9 rounded-full bg-[#d3e2d8] text-[#1b462e] font-bold text-[12px] flex items-center justify-center tracking-wide hover:ring-2 hover:ring-white/40 cursor-pointer overflow-hidden shrink-0 border border-white/20"
          >
            {avatarUrl && !imageError ? (
              <img
                key={avatarUrl}
                src={avatarUrl}
                alt="Profile"
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
                onLoad={() => setImageError(false)}
              />
            ) : (
              userInitials
            )}
          </button>

          {/* Mobile Menu */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-white p-1 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#163a26] border-t border-white/10 px-4 pt-3 pb-5 space-y-1.5">

          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;

            return (
              <button
                key={link.name}
                onClick={() => handleNavigation(link.path)}
                className={`block w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold ${
                  isActive
                    ? "bg-[#2c5d41] text-[#facc15]"
                    : "text-white hover:bg-white/5"
                }`}
              >
                {link.name}
              </button>
            );
          })}

        </div>
      )}
    </nav>
  );
}
