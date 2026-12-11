import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { stopDetailData } from '../../Data/stopDetailsData';

const StopDetails = ({ onBack, onReassign, onReschedule }) => {
  const { id, status, area, dateLabel, details, activities } = stopDetailData;

  const getStatusBadgeStyle = (currentStatus) => {
    switch (currentStatus) {
      case 'Missed':
        return 'bg-[#FBEAEA] text-[#B83232]';
      case 'Unassigned':
        return 'bg-[#FBF0D9] text-[#A86A14]';
      case 'On route':
        return 'bg-[#F3F2EC] text-[#4E594C]';
      case 'Delivered':
        return 'bg-[#E5F2E8] text-[#1D4E35]';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFBF7] p-6 md:p-10 font-sans text-[#1A4331]">
      <div className="max-w-7xl mx-auto">

        {/* Back Navigation */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1A4331] hover:underline mb-2.5 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Back to deliveries</span>
        </button>

        {/* Page Header & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-medium tracking-tight text-[#1A4331]">
                Stop {id}
              </h1>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadgeStyle(
                  status
                )}`}
              >
                {status}
              </span>
            </div>
            <p className="text-xs text-[#6B7267] mt-1.5">
              {area} · {dateLabel}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start">
            <button
              type="button"
              onClick={onReassign}
              className="bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Reassign stop
            </button>
            <button
              type="button"
              onClick={onReschedule}
              className="bg-white border border-[#E2E0D8] hover:bg-[#F5F4EE] text-[#1A4331] text-xs font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Reschedule delivery
            </button>
          </div>
        </div>

        {/* Two-Column Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

          {/* Left Card: Delivery details */}
          <div className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <h2 className="text-lg font-medium text-[#1A4331] mb-4">
              Delivery details
            </h2>

            <div className="divide-y divide-[#EFECE4]">
              {details.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between py-3.5 first:pt-2 last:pb-1 text-xs"
                >
                  <span className="text-[#6B7267]">{row.label}</span>
                  <span className="font-semibold text-[#1A4331]">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Card: Stop activity */}
          <div className="bg-white border border-[#E6E4DC] rounded-xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <h2 className="text-lg font-medium text-[#1A4331] mb-5">
              Stop activity
            </h2>

            <div>
              {activities.map((item, index) => {
                const isLast = index === activities.length - 1;
                return (
                  <div key={item.id} className="relative flex items-start gap-3.5">
                    {/* Vertical connector line */}
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute left-[4.5px] top-3.5 w-[1.5px] h-[calc(100%-4px)] bg-[#D9E2DC]"
                      />
                    )}

                    {/* Status dot */}
                    <span
                      className={`relative z-10 mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${item.dotColor}`}
                    />

                    {/* Activity text & timestamp */}
                    <div
                      className={`flex-1 flex items-start justify-between gap-4 ${
                        isLast ? 'pb-0' : 'pb-5'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#1A4331]">
                          {item.title}
                        </div>
                        <div className="text-xs text-[#6B7267] mt-0.5">
                          {item.description}
                        </div>
                      </div>
                      <span className="text-xs text-[#6B7267] tabular-nums shrink-0">
                        {item.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StopDetails;