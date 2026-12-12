export const orderDetailData = {
  id: '#AG-1048',
  status: 'Missed',
  customerName: 'Ananya Verma',
  dateLabel: '2 December 2026',
  itemsAndPayment: [
    { label: 'Cow milk · 1 L × 2', value: '₹168' },
    { label: 'Payment method', value: 'Aarogita wallet' },
    { label: 'Order total', value: '₹168' },
    { label: 'Payment status', value: 'Paid' },
  ],
  activities: [
    {
      id: 'ord-act-1',
      title: 'Marked missed',
      description: 'Customer unavailable at the door',
      time: '07:38',
      dotColor: 'bg-[#C83E37]',
    },
    {
      id: 'ord-act-2',
      title: 'Out for delivery',
      description: 'Assigned to Aman Yadav',
      time: '05:52',
      dotColor: 'bg-[#1D5C43]',
    },
    {
      id: 'ord-act-3',
      title: 'Order placed',
      description: 'Wallet payment received on 1 Dec',
      time: '20:11',
      dotColor: 'bg-[#1D5C43]',
    },
  ],
};