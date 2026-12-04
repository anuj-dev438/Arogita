export const PRODUCTS = [
  {
    id: 1,
    name: "Cow Milk",
    weight: "500 ml packet",
    tag: "Subscribe or buy once",
    price: 32,
    pouchColor: "bg-[#2e6445]",
    labelBg: "bg-[#eaf2ec]",
    lineColor: "bg-[#2e6445]",
  },
  {
    id: 2,
    name: "Buffalo Milk",
    weight: "500 ml packet",
    tag: "Subscribe or buy once",
    price: 38,
    pouchColor: "bg-[#1d3d8f]",
    labelBg: "bg-[#eef2fc]",
    lineColor: "bg-[#1d3d8f]",
  },
];

// Dashboard ki saari editable values
export const DASHBOARD_DATA = {
  initialMilkQty: 2,
  initialWalletBalance: 1240,

  milkPrice: 32,
  deliveryCharge: 30,
  addMoneyAmount: 500,

  banner: {
    label: "🥛 Natural Goodness",
    title: "Pure Milk, Pure Happiness",
    description: "Fresh • Nutritious • Full of Goodness",
    buttonText: "Shop Now →",
  },

  delivery: {
    activeTime: "TOMORROW, BY 9:00 AM",
    pausedTime: "DELIVERY PAUSED",
    productName: "Cow Milk 500 ml",
    extraProduct: "+ 1 × Dahi 400 g (one-time)",
    date: "Sat, 31 Oct",
    deadline: "Change or pause by 9:00 PM today",
    remainingTime: "2h 14m left",
    address: "Deliver to Flat 402, Green Park",
  },

  plan: {
    endDate: "18 Nov",
    remainingDays: "19 days",
  },

  offer: {
    text: "Get 1 week of ghee free on 30-day buffalo milk plans",
    code: "FRESH30",
  },

  searchPlaceholder: "Search milk, paneer, ghee and more",
};