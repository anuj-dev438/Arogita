// 1. Navbar Data
export const navbarData = {
  logo: {
    src: "/Images/milk.png",
    alt: "Arogita Natural Dairy",
    href: "#home",
  },
  links: [
    { id: 1, name: "Home", href: "#home" },
    { id: 2, name: "Shop dairy", href: "#shop" },
    { id: 3, name: "How it works", href: "#how-it-works" },
    { id: 4, name: "Plans", href: "#plans" },
  ],
  auth: {
    loginText: "Log in",
    loginHref: "#login",
    ctaText: "Try a 2-day trial",
  },
};

// 2. Hero Section Data
export const heroData = {
  badge: "FRESH DAIRY. YOUR EVERYDAY ROUTINE.",
  title: "Fresh mornings start here.",
  description:
    "Discover milk and dairy favourites. Start with a 2-day trial, then choose a plan that suits you.",
  primaryBtnText: "Try a 2-day trial",
  secondaryBtnText: "Explore dairy products",
  bottomNote: "Choose your milk, pack size and delivery routine.",
  promoBanner: {
    tag: "🌱 Fresh & Pure",
    heading: "Farm Fresh Dairy Products",
    subHeading: "Pure • Healthy • Delivered to Your Door",
    btnText: "Shop Now →",
    image: "/Images/milk.png",
  },
};

// 3. Pincode & Search Section Data
export const searchSectionData = {
  pincode: {
    title: "Do we deliver to you?",
    subtitle: "Enter your PIN code to check delivery availability.",
    placeholder: "Enter PIN code",
    buttonText: "Check",
  },
  searchBar: {
    placeholder: "Search milk, paneer, ghee and more",
    buttonText: "Search",
  },
};

// 4. Shop Dairy Products Data
export const dairyProductsData = [
  {
    id: 1,
    title: "Cow Milk",
    subtitle: "500 ml / 1 litre",
    description: "Choose your pack",
    image: "/images/cow-milk.png",
    price: 35,
  },
  {
    id: 2,
    title: "Buffalo Milk",
    subtitle: "500 ml / 1 litre",
    description: "Choose your pack",
    image: "/images/buffalo-milk.png",
    price: 42,
  },
  {
    id: 3,
    title: "Premium Desi Milk",
    subtitle: "Explore options",
    description: "Find your favourite",
    image: "/images/desi-milk.png",
    price: 55,
  },
  {
    id: 4,
    title: "Pure Cow Ghee",
    subtitle: "500 g",
    description: "For everyday cooking",
    image: "/images/ghee.png",
    price: 450,
  },
  {
    id: 5,
    title: "Fresh Paneer",
    subtitle: "200 g",
    description: "Soft & creamy",
    image: "/images/paneer.png",
    price: 90,
  },
  {
    id: 6,
    title: "Natural Curd",
    subtitle: "400 g",
    description: "For your daily meals",
    image: "/images/curd.png",
    price: 45,
  },
];

// 5. Routine Plans Data
export const routinePlansData = [
  {
    id: "daily",
    title: "Daily",
    description: "Build a daily milk delivery routine.",
    linkText: "Explore daily plans →",
  },
  {
    id: "weekend",
    title: "Weekend",
    description: "Plan your weekend milk deliveries.",
    linkText: "Explore weekend plans →",
  },
  {
    id: "monthly",
    title: "Monthly",
    description: "Set up your month of dairy deliveries.",
    linkText: "Explore monthly plans →",
  },
];

export const deliveryNoticeText =
  "Book your delivery at least 28 hours in advance. Available dates are shown when you book.";

// 6. Steps & Bottom CTA Data
export const deliveryStepsData = [
  {
    step: 1,
    title: "Check your area",
    description: "Enter your PIN code to check delivery availability.",
  },
  {
    step: 2,
    title: "Choose your dairy",
    description: "Pick products, milk type and pouch size.",
  },
  {
    step: 3,
    title: "Choose how to start",
    description: "Try 2 days or select a subscription and delivery cadence.",
  },
];

export const bottomCtaData = {
  heading: "Ready for your first delivery?",
  subHeading: "Start small with a 2-day trial.",
  buttonText: "Try a 2-day trial",
};

export const footerData = {
  logo: {
    src: "/images/arogita-logo.png",
    alt: "Arogita Natural Dairy",
  },
  tagline: "Freshness, delivered daily.",
  description: "Milk and dairy favourites, delivered around your everyday routine.",
  columns: [
    {
      title: "Shop dairy",
      links: [
        { name: "Cow Milk", href: "#cow-milk" },
        { name: "Buffalo Milk", href: "#buffalo-milk" },
        { name: "Dairy Store", href: "#dairy-store" },
      ],
    },
    {
      title: "Your account",
      links: [
        { name: "My plans", href: "#my-plans" },
        { name: "Deliveries", href: "#deliveries" },
        { name: "Wallet", href: "#wallet" },
        { name: "My account", href: "#account" },
      ],
    },
    {
      title: "We’re here to help",
      links: [
        { name: "Help & support", href: "#help" },
        { name: "Delivery information", href: "#delivery-info" },
        { name: "Privacy policy", href: "#privacy" },
        { name: "Terms & conditions", href: "#terms" },
      ],
    },
  ],
  copyright: "© 2026 Aarogita. All rights reserved.",
  subtext: "Your dairy. Your routine.",
};



export const subscribeData = {
  product: {
    name: "Cow Milk - 500 ml",
    price: 32,
    unit: "packet",
    imageType: "milk-carton",
  },
  planLengths: [
    { id: "7days", label: "7 days" },
    { id: "15days", label: "15 days" },
    { id: "30days", label: "30 days" },
  ],
  startDate: "Sat, 31 Oct 2026",
  billingOptions: [
    {
      id: "wallet",
      title: "Daily from wallet",
      description: "Charged after each delivery · recommended",
      isSelected: true,
    },
    {
      id: "prepay",
      title: "Prepay full plan",
      description: "Reserve plan value from wallet up front",
      isSelected: false,
    },
  ],
  alertMessage: "After your plan ends, we keep delivering for 3 free days while you renew.",
  summary: {
    quantity: 2,
    pricePerUnit: 32,
    days: 30,
    discount: 96,
    baseTotal: 1920,
    finalTotal: 1824,
  },
};


// plansData.js

export const tabs = ['Active (2)', 'Paused', 'Ended'];

export const plansData = [
  {
    id: 'plan_1',
    title: 'Cow Milk - 2 × 500 ml',
    priceInfo: 'Daily · ₹64/day',
    type: 'active', // Determines the UI layout
    statusBadge: 'Active',
    progress: {
      delivered: 11,
      total: 30,
      left: 19,
    },
    deliveryInfo: {
      next: 'Tomorrow',
      endsOn: '18 Nov',
    },
  },
  {
    id: 'plan_2',
    title: 'Buffalo Milk - 1 × 500 ml',
    priceInfo: 'Daily · ₹38/day',
    type: 'grace', // Determines the UI layout
    statusBadge: 'Grace period',
    graceMessage: {
      text: 'Plan ended on ',
      date: '28 Oct.',
      suffix: ' Free delivery for 1 more day — renew to continue.',
    },
  },
];


// data.js

export const walletData = {
  availableBalance: "1,240.00",
  reserved: "0.00",
  dailySpend: "64",
  lasts: "~19 days",
  alertThreshold: 200,
};

export const transactions = [
  {
    id: "TXN-88412",
    type: "debit",
    title: "Daily charge · Cow Milk 2x",
    date: "30 Oct, 7:12 AM",
    amount: -64,
  },
  {
    id: "CMP-1021",
    type: "credit",
    title: "Complaint credit · spoiled pack",
    date: "29 Oct · CMP-1021 approved",
    amount: 32,
  },
  {
    id: "TXN-88310",
    type: "debit",
    title: "Daily charge · Cow Milk 2x",
    date: "29 Oct, 7:05 AM",
    amount: -64,
  },
  {
    id: "PAY-55120",
    type: "credit",
    title: "Wallet top-up · UPI",
    date: "27 Oct · PAY-55120",
    amount: 1000,
  },
  {
    id: "FREE-01",
    type: "zero",
    title: "Grace delivery · Buffalo Milk",
    date: "27 Oct · free day 1 of 3",
    amount: 0,
  }
];

// data.js

export const walletInfo = {
  currentBalance: 1240,
};

export const quickAmounts = [500, 1000, 2000, 5000];

export const paymentMethods = [
  {
    id: "upi",
    name: "UPI",
    description: "GPay, PhonePe, Paytm",
  },
  {
    id: "card",
    name: "Debit / Credit card",
    description: "Choose a card",
  },
  {
    id: "netbanking",
    name: "Net banking",
    description: "Choose your bank",
  },
];