
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTodayDeliveries } from '../../services/deliveryService';

const statusBadgeStyles = {
  Next: 'bg-[#f4f1d6] text-[#6d6219]',
  Pending: 'bg-[#ebeae4] text-[#555752]',
  Delivered: 'bg-[#dcebe1] text-[#1b462d]',
  Unavailable: 'bg-[#fae3e3] text-[#a32a2a]',
};

const TodaysDeliveries = () => {
const navigate = useNavigate();
const [data, setData] = useState(null);
const [selectedArea, setSelectedArea] = useState('ALL');
const [loading, setLoading] = useState(true);

useEffect(() => {
  getTodayDeliveries()
    .then((res) => setData(res?.data ?? res))
    .catch(() => navigate('/login'))
    .finally(() => setLoading(false));
}, [navigate]);

if (loading) return <div className="p-8 text-center">Loading today's deliveries...</div>;
if (!data) return null;

const summary = data.summary || {};
const stops = Array.isArray(data.stops) ? data.stops : [];

const stats = [
  { id: 1, value: summary.assigned ?? 0, label: 'Assigned' },
  { id: 2, value: summary.delivered ?? 0, label: 'Delivered' },
  { id: 3, value: summary.failed ?? 0, label: 'Failed' },
  { id: 4, value: summary.pending ?? 0, label: 'Pending' },
];

const progressPercentage = summary.completionPercentage ?? 0;
const areas = data.zones || [];
const filteredDeliveries =
  selectedArea === 'ALL'
    ? stops
    : stops.filter((s) => s.zone === selectedArea);

const handleDeliveryClick = (delivery) => {
  navigate('/Delivery-details', {
    state: {
      delivery,
    },
  });
};

  return (
    <div className="min-h-screen bg-[#fcfbf4] flex flex-col justify-between text-[#1f2937] font-sans">

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-8 pb-12">

        {/* Header */}
        <div className="mb-7 text-left">
          <h1 className="!text-3xl sm:text-[28px] font-bold !text-[#1e2532] !mb-2 tracking-tight">
            Today’s deliveries
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            {data.date}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="bg-white border border-gray-200/80 rounded-2xl py-6 px-4 text-center shadow-sm"
            >
              <div className="text-2xl sm:text-[26px] font-bold text-[#1b462d]">
                {stat.value}
              </div>

              <div className="text-xs text-gray-500 mt-1.5 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="mb-7">
          <div className="flex items-center justify-between text-xs font-bold mb-2">
            <span className="text-[#1e2532]">
              Target: all delivered by {data.targetBy || '9:00 AM'}
            </span>

            <span className="text-[#1b462d]">
              {progressPercentage}%
            </span>
          </div>

          <div className="w-full h-2 bg-[#e8e7df] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#24593a] rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Area Filters */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6">
          <button
            onClick={() => setSelectedArea('ALL')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              selectedArea === 'ALL'
                ? 'bg-[#1e2532] text-white'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            All · {stops.length}
          </button>

          {areas.map((area) => {
            const isActive = selectedArea === area.name;

            return (
              <button
                key={area.name}
                onClick={() => setSelectedArea(area.name)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1e2532] text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {area.name} · {area.count}
              </button>
            );
          })}
        </div>

        {/* Delivery Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {filteredDeliveries.map((item) => {
            const isNext = item.isNext;

            return (
              <div
                key={item.id}
                onClick={() => handleDeliveryClick(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleDeliveryClick(item);
                  }
                }}
                className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-sm hover:border-[#1b462d] hover:shadow-md transition-all cursor-pointer"
              >

                {/* Customer Name */}
                <div className="flex items-center gap-3 mb-3.5">

                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      isNext
                        ? 'bg-[#1b462d] text-white'
                        : 'bg-[#ebeae4] text-[#4b5563]'
                    }`}
                  >
                    {item.stopNumber}
                  </span>

                  <h3 className="text-[15px] font-bold text-[#1e2532] text-left">
                    {item.customer?.name || 'Customer'}
                  </h3>

                </div>

                {/* Status */}
                <div className="mb-3 text-left">
                  <span
                    className={`inline-block text-[11px] font-semibold px-3 py-1 rounded-full ${
                      statusBadgeStyles[item.displayStatus] ||
                      'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.displayStatus}
                  </span>
                </div>

                {/* Address */}
                <p className="text-xs text-gray-500 mb-1.5 text-left">
                  {[item.address?.line1, item.address?.line2, item.address?.city]
                    .filter(Boolean)
                    .join(', ')}
                </p>

                {/* Items */}
                <p className="text-xs font-semibold text-[#1e2532] text-left">
                  {item.itemsSummary}
                </p>

                <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
                  <span className="text-xs font-semibold text-[#1b462d]">
                    View details →
                  </span>
                </div>

              </div>
            );
          })}

          {filteredDeliveries.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500 bg-white rounded-2xl border border-gray-200">
              No deliveries found in this area.
            </div>
          )}

        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-8 pb-6">
        <div className="border-t border-gray-200/80 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>Aarogita - Freshness, delivered daily.</span>
          <span>Help &amp; support - Your privacy</span>
        </div>
      </footer>

    </div>
  );
};

export default TodaysDeliveries;
