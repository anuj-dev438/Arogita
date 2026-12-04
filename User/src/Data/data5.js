// data.js

export const tabsData = ["Calendar", "Upcoming", "History"];

export const calendarData = {
  monthYear: "Oct – Nov 2026",
  daysOfWeek: ["M", "T", "W", "T", "F", "S", "S"],
  // status: 'delivered' | 'paused' | 'missed' | 'selected' | 'free' | 'normal'
  dates: [
    { id: 1, date: "19", status: "delivered" },
    { id: 2, date: "20", status: "delivered" },
    { id: 3, date: "21", status: "paused" },
    { id: 4, date: "22", status: "paused" },
    { id: 5, date: "23", status: "delivered" },
    { id: 6, date: "24", status: "delivered" },
    { id: 7, date: "25", status: "delivered" },
    { id: 8, date: "26", status: "delivered" },
    { id: 9, date: "27", status: "missed" },
    { id: 10, date: "28", status: "delivered" },
    { id: 11, date: "29", status: "delivered" },
    { id: 12, date: "30", status: "delivered" },
    { id: 13, date: "31", status: "selected" },
    { id: 14, date: "1", status: "free" },
  ],
};

export const legendData = [
  { label: "Delivered", color: "bg-[#e6ece7]" }, // લાઇટ ગ્રીન
  { label: "Paused", color: "bg-[#fdf1cc]" },    // લાઇટ યલો
  { label: "Missed", color: "bg-[#fae3e3]" },    // લાઇટ રેડ
  { label: "Free day", color: "bg-white border border-gray-200" },
];

export const deliveryDetailsData = [
  {
    id: 1,
    date: "Thu, 29 Oct",
    status: "DELIVERED • 7:05 AM",
    statusType: "delivered",
    product: "Cow Milk 500 ml × 2",
    subInfo: "Charge ₹64 • TXN-88310",
    extraItem: "Dahi 400 g × 1 • one-time ₹30",
    actionText: "Report a problem →",
  },
  {
    id: 2,
    date: "Tue, 27 Oct",
    status: "MISSED • CUSTOMER UNAVAILABLE",
    statusType: "missed",
    description: "Not charged. Contact support if this is wrong.",
  },
];

export const footerData = {
  brand: "Aarogta",
  tagline: "Freshness, delivered daily.",
  links: ["Help & support", "Your privacy"],
};