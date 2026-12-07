import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { getTodayDeliveries } from '../../services/deliveryService';

const ProductThumbnail = ({ type }) => {
  if (type === 'milk') {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#f1efe9] flex items-center justify-center shrink-0">
        <svg viewBox="0 0 36 36" className="w-7 h-7">
          <path d="M12 8h12l2 6v14a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2V14l2-6z" fill="#ffffff" stroke="#d1d5db" strokeWidth="1.2" />
          <rect x="13" y="6" width="10" height="2.5" rx="1" fill="#2d6a4f" />
          <path d="M10.5 15h15v6h-15z" fill="#e6f2ec" />
          <line x1="15" y1="17.5" x2="21" y2="17.5" stroke="#2d6a4f" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="16" y1="19.5" x2="20" y2="19.5" stroke="#2d6a4f" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-xl bg-[#f1efe9] flex items-center justify-center shrink-0">
      <svg viewBox="0 0 36 36" className="w-7 h-7">
        <path d="M11 11h14l-1.5 16a2 2 0 0 1-2 1.8h-7a2 2 0 0 1-2-1.8L11 11z" fill="#b46928" />
        <rect x="10" y="9" width="16" height="2.5" rx="1" fill="#d97706" />
        <path d="M12.2 16h11.6l-.6 6H12.8l-.6-6z" fill="#fef3c7" />
      </svg>
    </div>
  );
};

const DeliveryComplete = ({ onNextStop }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(location.state?.delivery || null);
  const [completedAt, setCompletedAt] = useState(
    location.state?.completedAt || null
  );
  const [nextStop, setNextStop] = useState(null);
  const [loading, setLoading] = useState(!location.state?.delivery);
  const [progress, setProgress] = useState({ completed: 0, remaining: 0 });

  useEffect(() => {
    getTodayDeliveries()
      .then((res) => {
        const data = res.data;
        setProgress({
          completed: data.summary.delivered,
          remaining: data.summary.pending,
        });

        const stops = data.stops || [];
        const upcoming = stops.find((s) => s.isNext) || null;
        setNextStop(upcoming);

        if (!location.state?.delivery) {
          const deliveredStops = stops
            .filter((s) => s.status === 'DELIVERED')
            .sort(
              (a, b) =>
                new Date(b.deliveredAt || 0).getTime() -
                new Date(a.deliveredAt || 0).getTime()
            );
          if (deliveredStops.length > 0) {
            setDelivery(deliveredStops[0]);
            setCompletedAt(deliveredStops[0].deliveredAt || null);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [location.state?.delivery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcfbf4] flex items-center justify-center p-4 text-sm text-gray-600">
        Loading delivery summary...
      </div>
    );
  }

  if (!delivery) {
    return (
      <div className="min-h-screen bg-[#fcfbf4] flex flex-col items-center justify-center p-4 gap-3">
        <p className="text-sm text-gray-600">No completed delivery found for today.</p>
        <button
          onClick={() => navigate('/Today-Delivery')}
          className="bg-[#2f6647] text-white px-6 py-3 rounded-xl text-sm font-bold cursor-pointer"
        >
          Back to Today&apos;s Deliveries
        </button>
      </div>
    );
  }

  const handleNextStop = () => {
    if (onNextStop) {
      onNextStop();
      return;
    }
    if (nextStop) {
      navigate('/Delivery-details', { state: { delivery: nextStop } });
    } else {
      navigate('/Today-Delivery');
    }
  };

  const fullAddress = [
    delivery.address?.line1,
    delivery.address?.line2,
    delivery.address?.city,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="min-h-screen bg-[#fcfbf4] flex flex-col justify-between text-[#1f2937] font-sans">
      {/* Main Container */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-4 pb-8">
        {/* Hardcoded Page Header */}
        <div className="mb-7 text-left">
          <h1 className="!text-3xl sm:text-[28px] font-bold !text-[#1e2532] !mb-2 tracking-tight">
            Delivery complete
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            This stop is successfully completed.
          </p>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (7 cols): Success Banner & Customer Card */}
          <div className="lg:col-span-7 space-y-6">
            {/* Mint Green Success Card */}
            <div className="bg-[#e3efe7] rounded-2xl py-12 px-6 flex flex-col items-center justify-center text-center">
              {/* Outer Soft Sage Ring + White Circle */}
              <div className="w-24 h-24 rounded-full bg-[#cce3d4] flex items-center justify-center mb-5">
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-2xs">
                  <Check className="w-7 h-7 text-[#1b462d] stroke-[2.25]" />
                </div>
              </div>

              <h2 className="text-2xl sm:text-[26px] font-bold !text-[#1e2532] tracking-tight">
                Order delivered!
              </h2>
              <p className="text-xs font-bold text-[#2b6243] mt-2">
                {completedAt ? new Date(completedAt).toLocaleString() : 'Just now'}
              </p>
            </div>

            {/* Customer Info Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-6 text-left shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <h3 className="text-base font-bold text-[#1b462d] mb-2">
                {delivery.customer?.name || 'Customer'}
              </h3>
              <p className="text-xs sm:text-[13px] text-gray-500 mb-5">
                {fullAddress}
              </p>
              <p className="text-[11px] text-gray-500">
                Delivery marked complete for this customer
              </p>
            </div>
          </div>

          {/* Right Column (5 cols): Items Delivered, Stop Stats & CTA */}
          <div className="lg:col-span-5 space-y-5">
            {/* Items Delivered Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <h2 className="text-base font-bold text-left !text-[#1b462d] mb-5">
                Items delivered
              </h2>

              <div className="space-y-4">
                {(delivery.items || []).map((item) => {
                  const thumbType = item.productName?.toLowerCase().includes('milk')
                    ? 'milk'
                    : 'other';
                  return (
                    <div key={item.id} className="flex items-center gap-3.5">
                      <ProductThumbnail type={thumbType} />
                      <span className="text-xs sm:text-sm font-bold text-[#1e2532]">
                        {`${item.productName} ${item.variantName} × ${item.quantity}`.trim()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2 Mini Stat Cards (Completed & Stops remaining) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200/80 rounded-2xl py-5 px-4 text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                <div className="text-2xl font-bold text-[#1b462d]">
                  {progress.completed}
                </div>
                <div className="text-xs text-gray-500 mt-1 font-medium">
                  Completed
                </div>
              </div>

              <div className="bg-white border border-gray-200/80 rounded-2xl py-5 px-4 text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                <div className="text-2xl font-bold text-[#1b462d]">
                  {progress.remaining}
                </div>
                <div className="text-xs text-gray-500 mt-1 font-medium">
                  Stops remaining
                </div>
              </div>
            </div>

            {/* Primary CTA Button */}
            <button
              onClick={handleNextStop}
              className="w-full py-3.5 px-4 bg-[#2f6647] hover:bg-[#255339] text-white text-xs sm:text-sm font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
            >
              {nextStop ? 'Go to next stop' : 'Back to Today\'s Deliveries'}
            </button>
          </div>
        </div>
      </div>

      {/* Hardcoded Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-8 pb-6">
        <div className="border-t border-gray-200/80 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>Aarogita - Freshness, delivered daily.</span>
          <span>Help &amp; support - Your privacy</span>
        </div>
      </footer>
    </div>
  );
};

export default DeliveryComplete;