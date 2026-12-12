export const deliveryStats = [
  {
    id: 'scheduled-stops',
    count: 148,
    label: 'Scheduled stops',
  },
  {
    id: 'unassigned',
    count: 12,
    label: 'Unassigned',
  },
  {
    id: 'missed',
    count: 7,
    label: 'Missed',
  },
];

export const weekDates = [
  { id: 1, day: 'Tue', date: '1' },
  { id: 2, day: 'Wed', date: '2' },
  { id: 3, day: 'Thu', date: '3' },
  { id: 4, day: 'Fri', date: '4' },
  { id: 5, day: 'Sat', date: '5' },
  { id: 6, day: 'Sun', date: '6' },
  { id: 7, day: 'Mon', date: '7' },
];

export const deliveryFilterTabs = [
  { id: 'all', label: 'All stops' },
  { id: 'unassigned', label: 'Unassigned' },
  { id: 'missed', label: 'Missed' },
  { id: 'delivered', label: 'Delivered' },
];

export const deliveryStops = [
  {
    id: '#DL-103',
    customer: 'Ananya Verma',
    area: 'Indirapuram',
    partner: 'Aman Yadav',
    timeSlot: '06:00–08:00',
    status: 'Missed',
  },
  {
    id: '#DL-118',
    customer: 'Rahul Gupta',
    area: 'Vasundhara',
    partner: 'Unassigned',
    timeSlot: '08:00–10:00',
    status: 'Unassigned',
  },
  {
    id: '#DL-121',
    customer: 'Neha Sharma',
    area: 'Indirapuram',
    partner: 'Aman Yadav',
    timeSlot: '06:00–08:00',
    status: 'On route',
  },
  {
    id: '#DL-129',
    customer: 'Kabir Singh',
    area: 'Vaishali',
    partner: 'Sana Khan',
    timeSlot: '06:00–08:00',
    status: 'Delivered',
  },
];