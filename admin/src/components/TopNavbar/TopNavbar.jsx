
import React, { useState, useEffect } from "react";
import { Calendar, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getUnreadNotificationCount } from "../../services/notificationService";

export default function TopNavbar({
  title = "Operations",
  onDateClick,
}) {
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);

  // Dynamic current date
  const dateText = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Fetch ADMIN's own unread notification count
  useEffect(() => {
    let active = true;

    const fetchUnreadCount = async () => {
      try {
        const result = await getUnreadNotificationCount();

        if (active) {
          const count =
            result?.data?.unreadCount ??
            result?.data?.count ??
            result?.unreadCount ??
            result?.count ??
            0;

          setUnreadCount(Number(count) || 0);
        }
      } catch (error) {
        console.error("Admin unread notification error:", error);
      }
    };

    fetchUnreadCount();

    // Refresh every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="flex h-14 w-full items-center justify-between border-b border-[#e4e9e0] bg-[#fcfdf9] px-6 text-[#233329]">

      {/* Page Title */}
      <div className="flex items-center">
        <span className="text-[14px] font-semibold tracking-tight text-[#14472b]">
          {title}
        </span>
      </div>

      <div className="flex items-center gap-6">

        {/* Dynamic Date */}
        <button
          type="button"
          onClick={onDateClick}
          className="flex items-center gap-2 rounded-md px-2 py-1 text-[13px] font-medium text-[#5c6c62] transition-colors hover:bg-[#eff4ed]"
        >
          <Calendar
            className="h-4 w-4 text-[#6d7d73]"
            strokeWidth={1.75}
          />

          <span>{dateText}</span>
        </button>

        {/* Admin Notification Inbox */}
        <button
          type="button"
          onClick={() => navigate("/Notifications")}
          aria-label="Open Admin Notifications"
          title="Admin Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#5c6c62] transition-colors hover:bg-[#eff4ed]"
        >
          <Bell
            className="h-[19px] w-[19px]"
            strokeWidth={1.75}
          />

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

      </div>
    </header>
  );
}
