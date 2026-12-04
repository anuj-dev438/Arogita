import React, { useState } from "react";
import { Image, Camera, Check } from "lucide-react";
import {
  productInfo,
  problemReasons,
  reviewInfoMessage,
  defaultDetailsText,
  footerData,
} from "./data";

const ReportProblem = () => {
  // રીઝન સિલેક્ટ કરવા માટેનું સ્ટેટ (ડિફોલ્ટ પહેલી રીઝન)
  const [selectedReason, setSelectedReason] = useState(problemReasons[0]);
  
  // ડિટેલ્સ માટેનું સ્ટેટ
  const [details, setDetails] = useState(defaultDetailsText);

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">
      <div className="max-w-6xl mx-auto w-full px-4 py-8 flex-grow">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#1e293b] mb-2">Report a Problem</h1>
          <p className="text-sm text-gray-500">
            Tell us what went wrong with your delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Form Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Product Info Card */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center">
              {/* Pouch Placeholder Image */}
              <div className="w-16 h-16 bg-[#f4f6f4] rounded-lg border border-gray-100 flex items-center justify-center mr-4 flex-shrink-0 relative overflow-hidden">
                 {/* મિલ્ક પેકેટ જેવો દેખાવ બનાવવા માટે CSS */}
                 <div className="w-10 h-12 bg-white border border-gray-200 rounded-sm relative">
                    <div className="absolute top-0 left-0 right-0 h-2 bg-[#2e6b52]"></div>
                    <div className="absolute top-4 left-2 right-2 h-1 bg-[#a3c4b5]"></div>
                    <div className="absolute top-6 left-2 right-2 h-1 bg-[#a3c4b5]"></div>
                 </div>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm mb-1">{productInfo.title}</h3>
                <p className="text-xs text-gray-500">{productInfo.deliveryInfo}</p>
              </div>
            </div>

            {/* Reasons Selection */}
            <div>
              <h3 className="font-bold text-sm text-gray-900 mb-3">What went wrong?</h3>
              <div className="flex flex-wrap gap-2">
                {problemReasons.map((reason) => (
                  <button
                    key={reason}
                    onClick={() => setSelectedReason(reason)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${
                      selectedReason === reason
                        ? "bg-[#1e293b] text-white border-[#1e293b]"
                        : "bg-white text-gray-600 border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            {/* Photo Upload Section */}
            <div>
              <h3 className="font-bold text-sm text-gray-900 mb-1">
                Add photos <span className="text-gray-400 font-normal">(required for spoiled items)</span>
              </h3>
              <div className="flex space-x-3 mt-3">
                {/* Uploaded Photo (Fake) */}
                <div className="w-14 h-14 bg-[#fdf8e7] border border-[#fdeec5] rounded-xl flex items-center justify-center cursor-pointer">
                  <Image size={20} className="text-[#d97706]" />
                </div>
                {/* Add Photo Button */}
                <div className="w-14 h-14 bg-white border border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                  <Camera size={20} className="text-gray-500" />
                </div>
              </div>
            </div>

            {/* Details Textarea */}
            <div>
              <h3 className="font-bold text-sm text-gray-900 mb-2">Details</h3>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                className="w-full border border-gray-200 rounded-2xl p-4 text-sm text-gray-700 bg-white focus:outline-none focus:border-[#2e6b52] focus:ring-1 focus:ring-[#2e6b52] transition-all resize-none shadow-sm"
                placeholder="Provide more details about the issue..."
              ></textarea>
            </div>

          </div>

          {/* Right Column: Info & Submit */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              
              {/* Review Info Box */}
              <div className="bg-[#eef2ff] rounded-xl p-4 flex items-start mb-4">
                <Check size={18} className="text-[#4f46e5] mt-0.5 mr-3 flex-shrink-0" />
                <p className="text-xs text-[#4338ca] leading-relaxed font-medium">
                  {reviewInfoMessage}
                </p>
              </div>

              {/* Submit Button */}
              <button className="w-full bg-[#2e6b52] hover:bg-[#245542] text-white font-bold py-3.5 rounded-xl transition-colors shadow-sm">
                Submit complaint
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6 bg-[#fcfaf4]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
          <div className="mb-4 md:mb-0">
            <span className="font-semibold text-gray-700">{footerData.brand}</span> - {footerData.tagline}
          </div>
          <div className="flex space-x-4">
            {footerData.links.map((link, index) => (
              <React.Fragment key={index}>
                <a href="#" className="hover:text-gray-800">{link}</a>
                {index !== footerData.links.length - 1 && <span>•</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ReportProblem;