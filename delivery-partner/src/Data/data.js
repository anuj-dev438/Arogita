export const partnerData = {
  partnerId: "AR-0001",
  verificationStatus: "VERIFIED",
  dutyStatus: "ON DUTY",
  stats: [
    { id: 1, value: "27", label: "Delivered today" },
    { id: 2, value: "98%", label: "Success rate" },
    { id: 3, value: "4.9", label: "Partner rating" },
  ],
  accountMenu: [
    {
      id: "personal",
      label: "Personal details",
      icon: "user",
      route: "/profile/personal-details",
    },
    {
      id: "vehicle",
      label: "Vehicle details",
      icon: "truck",
      route: "/profile/vehicle-details",
    },
    {
      id: "documents",
      label: "Documents & verification",
      icon: "document",
      route: "/profile/documents",
    },
    {
      id: "earnings",
      label: "Earnings & payment history",
      icon: "earnings",
      route: "/profile/earnings",
    },
  ],
};