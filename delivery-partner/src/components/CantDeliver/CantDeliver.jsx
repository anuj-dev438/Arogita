import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { cantDeliverData } from '../../Data/cantDeliverData';
import { failJob } from '../../services/deliveryService';

const CantDeliver = ({ onSubmitFailed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const delivery = location.state?.delivery;
  const { defaultReasonId, reasons, notePlaceholder } = cantDeliverData;

  const [selectedReason, setSelectedReason] = useState(defaultReasonId);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recordedTimeText] = useState(() =>
    new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (onSubmitFailed) {
      onSubmitFailed({
        reasonCode: selectedReason,
        note: note.trim(),
      });
      return;
    }

    if (!delivery) return;
    setSubmitting(true);
    try {
      await failJob(delivery.id, {
        reasonCode: selectedReason,
        note: note.trim() || undefined,
      });
      navigate('/Today-Delivery');
    } catch (err) {
      alert(err.message);
      if (err.status === 401) {
        navigate('/login');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const summaryText = delivery
    ? `${delivery.customer?.name || 'Customer'} · Stop ${delivery.stopNumber} · ${delivery.itemsSummary}`
    : '';

  return (
    <div className="min-h-screen bg-[#fcfbf4] flex flex-col justify-between text-[#1f2937] font-sans">
      {/* Main Container */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-4 pb-12">
        {/* Hardcoded Page Header */}
        <div className="mb-4 text-left">
          <h1 className="!text-3xl sm:text-[28px] font-bold !text-[#1e2532] !mb-2 tracking-tight">
            Can&apos;t deliver
          </h1>
          <p className="text-sm text-gray-500 mt-1">{summaryText}</p>
        </div>

        {/* Form Grid: Left (Reason Cards) | Right (Note, Timestamp & Submit) */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column (7 cols): Reason Selection */}
          <div className="lg:col-span-7">
            <h2 className="text-sm font-bold text-[#1e2532] mb-3">Reason</h2>

            <div className="space-y-3">
              {reasons.map((reason) => {
                const isSelected = selectedReason === reason.id;
                return (
                  <label
                    key={reason.id}
                    onClick={() => setSelectedReason(reason.id)}
                    className={`w-full bg-white rounded-xl px-4 py-3.5 flex items-center gap-3.5 cursor-pointer transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)] ${
                      isSelected
                        ? 'border border-[#2f6647]/60'
                        : 'border border-gray-200/80 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryReason"
                      value={reason.id}
                      checked={isSelected}
                      onChange={() => setSelectedReason(reason.id)}
                      className="sr-only"
                    />

                    {/* Custom Radio Circle */}
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#2f6647]'
                          : 'border border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>

                    <span className="text-xs sm:text-sm font-bold text-[#1e2532]">
                      {reason.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Right Column (5 cols): Optional Note, Auto Time & Submit Button */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <label
                htmlFor="delivery-note"
                className="block text-sm font-bold text-[#1e2532] mb-3"
              >
                Note (optional)
              </label>
              <textarea
                id="delivery-note"
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={notePlaceholder}
                className="w-full bg-white border border-gray-200/80 focus:border-[#2f6647] focus:outline-none rounded-xl p-4 text-xs sm:text-sm text-[#1e2532] placeholder:text-gray-400 resize-none shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
              />
            </div>

            {/* Auto Timestamp Banner */}
            <div className="bg-[#f0efe8] rounded-xl px-4 py-3.5 flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#2f6647] stroke-[1.75] shrink-0" />
              <span className="text-xs font-medium text-[#374151]">
                Time recorded automatically: {recordedTimeText}
              </span>
            </div>

            {/* Crimson Submit CTA */}
            <button
              type="submit"
              disabled={submitting || (!delivery && !onSubmitFailed)}
              className="w-full py-3.5 px-4 bg-[#b92718] hover:bg-[#9e2013] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit · mark failed'}
            </button>
          </div>
        </form>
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

export default CantDeliver;