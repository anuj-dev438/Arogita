// data.js

export const subscriptionDetails = {
  title: "Milk Subscription",
  plan: "Active: 1L A2 Milk Daily",
  billingCycle: "Billing Cycle: Monthly (1st)",
  nextPayment: "Next Payment: ₹2,400 (Oct 1st)",
  autoDebit: "Auto-Debit Enabled",
};

export const instantOrderDetails = {
  title: "Instant Dairy Order",
  items: "Paneer 500 g, Ghee 1 L, Curd",
  orderId: "Order ID: #AR98765",
  amountLabel: "Pay-Per-Order:",
  amountValue: "₹1,850",
};

export const paymentMethodsData = [
  {
    id: "upi",
    name: "UPI",
    subtitle: "Selected",
    isSelected: true,
  },
  {
    id: "card",
    name: "Debit / Credit Card",
    subtitle: "VISA --- 1432",
    isSelected: false,
  },
  {
    id: "netbanking",
    name: "Net Banking",
    subtitle: "Choose your bank",
    isSelected: false,
  },
];

export const paymentSummaryData = {
  title: "Payment summary",
  subtotal: "₹1,850.00",
  serviceFee: "₹25.00",
  total: "₹1,875.00",
};

// તમારી રિક્વેસ્ટ મુજબ ફૂટરમાં બ્રાન્ડનું નામ બદલ્યું છે
export const footerData = {
  brand: "MilkFresh", 
  tagline: "Freshness, delivered daily.",
  links: ["Help & support", "Your privacy"],
};