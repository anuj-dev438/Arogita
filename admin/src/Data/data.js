import {
  Home,
  ShoppingBag,
  Calendar,
  Truck,
  Package,
  Users,
  Wallet,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

export const brandConfig = {
  name: "Aarogita",
  workspace: "Admin workspace",
  logoUrl: "/aarogita-logo.png",
};

export const currentUser = {
  initials: "MS",
  name: "Meera Shah",
  role: "Administrator",
};

export const sidebarNavItems = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "subscriptions", label: "Subscriptions", icon: Calendar },
  { id: "deliveries", label: "Deliveries", icon: Truck },
  { id: "products", label: "Products & stock", icon: Package },
  { id: "customers", label: "Customers & support", icon: Users },
  { id: "wallet", label: "Wallet & refunds", icon: Wallet },
  { id: "staff", label: "Staff & roles", icon: ShieldCheck },
];

export const topBarData = {
  sectionTitle: "Operations",
  dateText: "Wednesday, 2 December 2026",
  hasUnreadNotifications: true,
};

export const operationsDashboardData = {
  header: {
    title: "Operations dashboard",
    subtitle: "Wednesday, 2 December · All delivery areas",
  },
  heroDispatch: {
    eyebrow: "WED 02 DEC / MORNING DISPATCH",
    title: "Today’s deliveries",
    completedStops: 112,
    totalStops: 148,
    completionPercentage: 76,
    ctaLabel: "Open dispatch",
  },
  attentionItems: [
    {
      id: "missed",
      title: "Missed deliveries",
      subtitle: "Review failed stops from the morning route",
      count: 7,
      countColor: "text-[#9f332c]",
      iconBg: "bg-[#fae8e6]",
      iconColor: "text-[#b6443d]",
      icon: AlertTriangle,
    },
    {
      id: "unassigned",
      title: "Unassigned stops",
      subtitle: "Assign partners before the next slot",
      count: 12,
      countColor: "text-[#8e5b12]",
      iconBg: "bg-[#fbf0d9]",
      iconColor: "text-[#a46c19]",
      icon: Truck,
    },
    {
      id: "refunds",
      title: "Refunds to review",
      subtitle: "Check linked orders before approving",
      count: 5,
      countColor: "text-[#14472b]",
      iconBg: "bg-[#e5f0eb]",
      iconColor: "text-[#1e5c3a]",
      icon: Wallet,
    },
  ],
  kpiStats: [
    { id: "orders", label: "Orders today", value: "148" },
    { id: "milk-plans", label: "Active milk plans", value: "326" },
    { id: "low-stock", label: "Low-stock products", value: "3" },
  ],
  deliverySlots: [
    {
      id: "slot-1",
      time: "06:00–08:00",
      stops: "119 stops",
      status: "112 complete · 7 missed",
    },
    {
      id: "slot-2",
      time: "08:00–10:00",
      stops: "29 stops",
      status: "17 assigned · 12 unassigned",
    },
  ],
};