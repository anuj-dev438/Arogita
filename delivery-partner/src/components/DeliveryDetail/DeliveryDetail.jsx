
import React, { useState } from 'react';
import { deliverJob } from '../../services/deliveryService';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  Package,
  CheckCircle,
  AlertCircle,
  Milk,
} from 'lucide-react';

import { useLocation, useNavigate } from 'react-router-dom';

const DeliveryDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Selected delivery from Today's Deliveries
  const delivery = location.state?.delivery;

  const [deliveryStatus] = useState(
    delivery?.displayStatus || delivery?.status || 'Pending'
  );
  const [submitting, setSubmitting] = useState(false);

  const fullAddress = delivery?.address
    ? [
        delivery.address.line1,
        delivery.address.line2,
        delivery.address.landmark,
        delivery.address.city,
      ]
        .filter(Boolean)
        .join(', ')
    : '';

  // Status styles
  const statusStyles = {
    Next: 'bg-[#f4f1d6] text-[#6d6219]',
    Pending: 'bg-[#ebeae4] text-[#555752]',
    Delivered: 'bg-[#dcebe1] text-[#1b462d]',
    Unavailable: 'bg-[#fae3e3] text-[#a32a2a]',
  };

  // Navigate to Google Maps
  const handleNavigate = () => {
    const address = encodeURIComponent(fullAddress);

    window.open(
      `https://www.google.com/maps/search/?api=1&query=${address}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  // Mark as delivered
  const handleDelivered = async () => {
    setSubmitting(true);
    try {
      const res = await deliverJob(delivery.id, {});
      navigate('/Complete-delivery', {
        state: {
          delivery,
          completedAt:
            res.data?.deliveredAt || res.data?.completionSummary?.deliveredAt,
        },
      });
    } catch (err) {
      alert(err.message);
      if (err.status === 401) {
        navigate('/login');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Redirect to Can't Deliver page
  const handleUnavailable = () => {
    navigate('/Cant-deliver', {
      state: {
        delivery,
      },
    });
  };

  // If no delivery is selected
  if (!delivery) {
    return (
      <div className="min-h-screen bg-[#fcfbf4] flex flex-col items-center justify-center px-4">

        <Package size={45} className="text-[#1b462d] mb-4" />

        <h2 className="text-xl font-bold text-[#1e2532]">
          No delivery selected
        </h2>

        <p className="text-sm text-gray-500 mt-2">
          Please select a delivery from today's delivery list.
        </p>

        <button
          onClick={() => navigate('/Today-Delivery')}
          className="mt-5 bg-[#1b462d] text-white px-6 py-3 rounded-xl font-semibold"
        >
          Back to deliveries
        </button>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfbf4] text-[#1f2937] font-sans">

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-8 pb-12">

        {/* Back Button */}
        <button
          onClick={() => navigate('/Today-Delivery')}
          className="flex items-center gap-2 text-sm font-semibold text-[#1b462d] hover:underline mb-6"
        >
          <ArrowLeft size={18} />
          Back to deliveries
        </button>

        {/* Page Heading */}
        <div className="mb-7 text-left">

          <h1 className="!text-3xl font-bold !mb-2 !text-[#1e2532]">
            Delivery details
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Delivery #{delivery.stopNumber}
          </p>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT SECTION */}
          <div className="lg:col-span-7 space-y-6">

            {/* Customer Information */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-left">

              <h2 className="text-base font-bold !text-[#1b462d] mb-5">
                Customer information
              </h2>

              {/* Customer Name */}
              <div className="mb-4">

                <p className="text-xs text-gray-400 mb-1">
                  Customer name
                </p>

                <h3 className="text-lg font-bold text-[#1e2532]">
                  {delivery.customer?.name}
                </h3>

              </div>

              {/* Customer Address */}
              <div className="flex items-start gap-3 mb-5">

                <MapPin
                  size={19}
                  className="text-[#1b462d] mt-0.5 shrink-0"
                />

                <div>

                  <p className="text-xs text-gray-400 mb-1">
                    Delivery address
                  </p>

                  <p className="text-sm text-gray-700 leading-6">
                    {fullAddress}
                  </p>

                </div>

              </div>

              {/* Google Maps Button */}
              <button
                onClick={handleNavigate}
                className="w-full flex items-center justify-center gap-2 bg-[#1b462d] hover:bg-[#153b26] text-white py-3 rounded-xl text-sm font-semibold transition-colors"
              >
                <Navigation size={17} />
                Navigate in Maps
              </button>

            </section>

            {/* Delivery Items */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">

              <div className="flex items-center gap-2 mb-5 text-left">

                <Package
                  size={19}
                  className="text-[#1b462d]"
                />

                <h2 className="text-base font-bold !text-[#1b462d]">
                  Items to deliver
                </h2>

              </div>

              <div className="bg-[#fcfbf4] border border-gray-100 rounded-xl p-4">

                <div className="flex items-start gap-3">

                  <div className="w-10 h-10 bg-[#e8efe9] rounded-xl flex items-center justify-center shrink-0">

                    <Milk
                      size={21}
                      className="text-[#1b462d]"
                    />

                  </div>

                  <div>

                    <p className="text-sm font-semibold text-left text-[#1e2532]">
                      Order items
                    </p>

                    <p className="text-sm text-gray-600 mt-1 leading-6">
                      {delivery.itemsSummary}
                    </p>

                  </div>

                </div>

              </div>

            </section>

          </div>

          {/* RIGHT SECTION */}
          <div className="lg:col-span-5 space-y-6">

            {/* Status Card */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-left">

              <h2 className="text-base font-bold !text-[#1b462d] mb-4">
                Delivery status
              </h2>

              <span
                className={`inline-block px-4 py-2 rounded-full text-xs font-bold ${
                  statusStyles[delivery.displayStatus || deliveryStatus] ||
                  'bg-gray-100 text-gray-700'
                }`}
              >
                {delivery.displayStatus || deliveryStatus}
              </span>

              <div className="border-t border-gray-100 mt-5 pt-5">

                <p className="text-xs text-gray-400 mb-2">
                  Delivery area
                </p>

                <p className="text-sm font-semibold text-[#1e2532]">
                  {delivery.zone}
                </p>

              </div>

            </section>

            {/* Delivery Actions */}
            <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm text-left">

              <h2 className="text-base font-bold !text-[#1b462d] mb-5">
                Update delivery
              </h2>

              {/* Mark Delivered */}
              <button
                onClick={handleDelivered}
                disabled={
                  submitting ||
                  deliveryStatus === 'Delivered' ||
                  deliveryStatus === 'Unavailable'
                }
                className="w-full flex items-center justify-center gap-2 bg-[#2f6647] hover:bg-[#255339] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl text-sm font-bold transition-colors"
              >
                <CheckCircle size={18} />
                {submitting ? 'Marking delivered...' : 'Mark as delivered'}
              </button>

              {/* Can't Deliver */}
              <button
                onClick={handleUnavailable}
                disabled={
                  submitting ||
                  deliveryStatus === 'Delivered' ||
                  deliveryStatus === 'Unavailable'
                }
                className="w-full flex items-center justify-center gap-2 mt-3 bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 py-3.5 rounded-xl text-sm font-bold transition-colors"
              >
                <AlertCircle size={18} />
                Can't deliver
              </button>

            </section>

          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 sm:px-8 pb-6 w-full">

        <div className="border-t border-gray-200 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">

          <span>
            Aarogita - Freshness, delivered daily.
          </span>

          <span>
            Help &amp; support - Your privacy
          </span>

        </div>

      </footer>

    </div>
  );
};

export default DeliveryDetail;
