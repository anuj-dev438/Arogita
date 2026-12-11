export const stopDetailData = {
  id: '#DL-103',
  status: 'Missed',
  area: 'Indirapuram',
  dateLabel: '2 December 2026',
  details: [
    { label: 'Customer', value: 'Ananya Verma' },
    { label: 'Linked order', value: '#AG-1048' },
    { label: 'Delivery slot', value: '06:00–08:00' },
    { label: 'Current partner', value: 'Aman Yadav' },
  ],
  activities: [
    {
      id: 'act-1',
      title: 'Marked missed',
      description: 'Customer unavailable at the door',
      time: '07:38',
      dotColor: 'bg-[#C83E37]',
    },
    {
      id: 'act-2',
      title: 'Arrival reported',
      description: 'Partner reached the building',
      time: '06:10',
      dotColor: 'bg-[#1D5C43]',
    },
    {
      id: 'act-3',
      title: 'On route',
      description: 'Morning route started',
      time: '05:52',
      dotColor: 'bg-[#1D5C43]',
    },
  ],
};