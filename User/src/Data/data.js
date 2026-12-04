// data.js

export const basketItems = [
  {
    id: 1,
    name: "Paneer",
    weight: "200 g",
    price: 90,
    quantity: 1,
    icon: "🧀",
    inStock: true,
  },
  {
    id: 2,
    name: "Makhan",
    weight: "100 g",
    price: 60,
    quantity: 2,
    icon: "🧈",
    inStock: true,
  },
  {
    id: 3,
    name: "Ghee",
    weight: "500 ml",
    price: 350,
    quantity: 1,
    icon: "🥫",
    inStock: false,
    statusText: "Out of stock for 31 Oct",
  },
];

export const deliveryDates = [
  { id: "d1", label: "Sat 31 Oct", isActive: true },
  { id: "d2", label: "Sun 1", isActive: false },
  { id: "d3", label: "Mon 2", isActive: false },
  { id: "d4", label: "Tue 3", isActive: false },
];

export const deliveryAddress = {
  type: "Home",
  address: "Flat 402, Tower B, Green Park",
};

export const orderSummary = {
  itemsCount: 3,
  itemTotal: 210,
  discountLabel: "FRESH30 applied",
  discountAmount: "- ₹10",
  deliveryCharge: "Free",
  walletText: "Pay from wallet",
  walletAmount: "₹200",
  grandTotal: "₹200",
};


// data.js

export const productData = {
  title: "Cow Milk",
  subtitle: "Fresh toned cow milk for your morning routine.",
  description: "Fresh toned cow milk, chilled and packed every morning. Delivered daily before 9:00 AM.",
  stockStatus: "IN STOCK",
  
  imageSrc: "/cow-milk-pouch.png", 
  packSizes: [
    { id: "500ml", label: "500 ml", price: 32, isActive: true },
    { id: "1l", label: "1 L", note: "coming soon", isActive: false, disabled: true }
  ],
  deliveryDetails: [
    { label: "Delivery days", value: "Every day" },
    { label: "Order cut-off", value: "10:00 PM for next day" },
    { label: "Offer", value: "5% off on 30-day plan" }
  ]
};

export const footerData = {
  brand: "Aarogta",
  tagline: "Freshness, delivered daily.",
  links: ["Help & support", "Your privacy"]
};



// data.js

export const planDetails = {
  title: "Cow Milk - 2 × 500 ml",
  subtitle: "Ends 16 Nov",
  icon: "🥛", // તમે અહીં ઇમેજ પાથ પણ આપી શકો છો
};

export const warningMessage = "Pause before 9:00 PM today to skip tomorrow's delivery. Later requests apply from the next eligible date.";

export const calendarData = {
  monthYear: "Oct – Nov 2026",
  daysOfWeek: ["M", "T", "W", "T", "F", "S", "S"],
  dates: [
    { id: 1, date: "26", isSelected: false, isCurrentMonth: false },
    { id: 2, date: "27", isSelected: false, isCurrentMonth: false },
    { id: 3, date: "28", isSelected: false, isCurrentMonth: false },
    { id: 4, date: "29", isSelected: false, isCurrentMonth: false },
    { id: 5, date: "30", isSelected: false, isCurrentMonth: false },
    { id: 6, date: "31", isSelected: true, isCurrentMonth: false },
    { id: 7, date: "1", isSelected: true, isCurrentMonth: true },
    { id: 8, date: "2", isSelected: true, isCurrentMonth: true },
    { id: 9, date: "3", isSelected: false, isCurrentMonth: true },
    { id: 10, date: "4", isSelected: false, isCurrentMonth: true },
    { id: 11, date: "5", isSelected: false, isCurrentMonth: true },
    { id: 12, date: "6", isSelected: false, isCurrentMonth: true },
    { id: 13, date: "7", isSelected: false, isCurrentMonth: true },
    { id: 14, date: "8", isSelected: false, isCurrentMonth: true },
  ],
};

export const pauseSummary = {
  title: "Pause summary",
  pausingLabel: "Pausing",
  pausingValue: "3 deliveries",
  newEndDateLabel: "New end date",
  oldDate: "18 Nov",
  newDate: "21 Nov",
  description: "Each paused day extends your plan by one day. You won't be charged for paused days.",
};

export const actionButtonText = "Pause 31 Oct – 2 Nov";

export const footerData1 = {
  brand: "Aarogta",
  tagline: "Freshness, delivered daily.",
  links: ["Help & support", "Your privacy"]
};