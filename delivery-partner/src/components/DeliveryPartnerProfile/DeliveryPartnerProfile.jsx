import React from 'react';
import { User, Truck, CreditCard, Wallet, ChevronRight } from 'lucide-react';
import { partnerData } from '../../Data/data';

const iconMap = {
  user: User,
  truck: Truck,
  document: CreditCard,
  earnings: Wallet,
};

const DeliveryPartnerProfile = () => {
  const { partnerId, verificationStatus, dutyStatus, stats, accountMenu } = partnerData;

  return (
    <div className="min-h-screen bg-[#fcfbf4] flex flex-col justify-between text-[#1f2937] font-sans">
      {/* Main Content Container */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-4 pb-12">
        {/* Hardcoded Page Header */}
        <div className="mb-5 text-left">
          <h1 className="!text-2xl sm:text-[28px] font-bold !text-[#1e2532] tracking-tight !mb-2">
            Delivery partner profile
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Your delivery partner account.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Dynamic Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stats.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200/80 rounded-2xl py-6 px-4 text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                >
                  <div className="text-2xl sm:text-[26px] font-bold text-[#1b462d]">
                    {item.value}
                  </div>
                  <div className="text-xs text-gray-500 mt-1.5 font-medium">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Account & Work Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] text-left">
              <h2 className="text-base font-bold !text-[#1e2532] mb-2">
                Account &amp; work
              </h2>

              <div className="divide-y divide-gray-100">
                {accountMenu.map((item) => {
                  const IconComponent = iconMap[item.icon] || User;
                  return (
                    <button
                      key={item.id}
                      onClick={() => console.log(`Navigate to ${item.route}`)}
                      className="w-full py-4 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors rounded-lg px-2 -mx-2 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <IconComponent className="w-[18px] h-[18px] text-[#1b462d] stroke-[1.75]" />
                        <span className="text-sm font-semibold text-[#1e2532]">
                          {item.label}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hardcoded Help & Support Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl px-6 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <button
                onClick={() => console.log('Navigate to /support')}
                className="w-full py-1 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors rounded-lg px-2 -mx-2 group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <User className="w-[18px] h-[18px] text-[#1b462d] stroke-[1.75]" />
                  <span className="text-sm font-semibold text-[#1e2532]">
                    Help &amp; support
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
              </button>
            </div>
          </div>

          {/* Right Column: Delivery Partner Card (4 cols) */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-gray-200/80 text-left rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <h2 className="text-base font-bold !text-[#1e2532] mb-5">
                Delivery Partner
              </h2>

              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-full bg-[#e6efe9] flex items-center justify-center shrink-0">
                  <User className="w-7 h-7 text-[#1b462d] stroke-[1.75]" />
                </div>

                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1.5">
                    Partner ID: {partnerId}
                  </p>
                  <span className="inline-block bg-[#e6efe9] text-[#1b462d] text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full uppercase">
                    {verificationStatus}
                  </span>
                </div>
              </div>

              <div>
                <span className="inline-block bg-[#e6efe9] text-[#1b462d] text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase">
                  {dutyStatus}
                </span>
              </div>
            </div>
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

export default DeliveryPartnerProfile;