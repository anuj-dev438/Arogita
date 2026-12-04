// data.js

export const orderTrackerData = {
  orderId: "Order #AR98765",
  steps: ["Ordered", "Packed", "Dispatched", "Delivered"],
  currentStepIndex: 2, // 0=Ordered, 1=Packed, 2=Dispatched, 3=Delivered
  statusTitle: "On Its Way",
  eta: "ETA: 3:15 PM - 3:45 PM",
  deliveryPartner: "Ramesh Kumar (4.8)",
  address: "12B, Maple Street, City, 560001",
};

export const recentOrdersData = [
  {
    id: 1,
    title: "Instant Grocery",
    subtitle: "Order #AR98751 • 25 Oct",
    amount: "₹480",
  },
  {
    id: 2,
    title: "Monthly Milk Bill",
    subtitle: "Oct subscription • Paid",
    amount: "₹2,450",
  },
  {
    id: 3,
    title: "Instant Grocery",
    subtitle: "Order #AR98744 • 23 Oct",
    amount: "₹390",
  },
];

export const footerData = {
  brand: "Aarogta",
  tagline: "Freshness, delivered daily.",
  links: ["Help & support", "Your privacy"],
};