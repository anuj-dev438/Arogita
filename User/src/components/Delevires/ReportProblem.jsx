
import React, { useRef, useState, useEffect } from "react";
import { Image, Camera, Check, X } from "lucide-react";

import {
  productInfo,
  problemReasons,
  reviewInfoMessage,
  defaultDetailsText,
  footerData,
} from "../../Data/data6";

import { createComplaint } from "../../services/report";

const ReportProblem = ({ orderId, uploadEvidenceImage }) => {
  const [selectedReason, setSelectedReason] = useState(problemReasons[0]);
  const [details, setDetails] = useState(defaultDetailsText);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const galleryRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    return () => {
      if (selectedPhoto) {
        URL.revokeObjectURL(selectedPhoto);
      }
    };
  }, [selectedPhoto]);

  // Map frontend reasons to backend complaint types
  const getComplaintType = (reason) => {
    const value = String(reason).toLowerCase();

    if (value.includes("spoiled") || value.includes("sour")) {
      return "SPOILED_PRODUCT";
    }

    if (value.includes("leaking")) {
      return "SPOILED_PRODUCT";
    }

    if (value.includes("wrong")) {
      return "WRONG_ITEM";
    }

    if (
      value.includes("missing") ||
      value.includes("not received")
    ) {
      return "MISSING_ITEM";
    }

    if (value.includes("late")) {
      return "LATE_DELIVERY";
    }

    if (value.includes("payment")) {
      return "PAYMENT_ISSUE";
    }

    return "OTHER";
  };

  const complaintType = getComplaintType(selectedReason);

  const requiresPhoto = complaintType === "SPOILED_PRODUCT";

  // Select photo
  const handlePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5 MB.");
      e.target.value = "";
      return;
    }

    if (selectedPhoto) {
      URL.revokeObjectURL(selectedPhoto);
    }

    setError("");
    setSuccess("");

    setSelectedPhoto(URL.createObjectURL(file));
    setPhotoFile(file);
  };

  // Remove photo
  const removePhoto = () => {
    if (selectedPhoto) {
      URL.revokeObjectURL(selectedPhoto);
    }

    setSelectedPhoto(null);
    setPhotoFile(null);

    if (galleryRef.current) galleryRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  };

  // Submit complaint to backend
  const handleSubmit = async () => {
    if (loading) return;

    setError("");
    setSuccess("");

    if (!selectedReason) {
      setError("Please select a problem reason.");
      return;
    }

    if (!details.trim()) {
      setError("Please enter complaint details.");
      return;
    }

    if (details.trim().length > 2000) {
      setError("Details cannot exceed 2000 characters.");
      return;
    }

    if (requiresPhoto && !photoFile) {
      setError("Photo proof is required for spoiled or leaking products.");
      return;
    }

    try {
      setLoading(true);

      let evidenceImageUrls = [];

      // Upload photo first to get its public URL
      if (photoFile) {
        if (typeof uploadEvidenceImage !== "function") {
          throw new Error(
            "Image upload service is not configured yet."
          );
        }

        const uploadedImage = await uploadEvidenceImage(photoFile);

        const imageUrl =
          typeof uploadedImage === "string"
            ? uploadedImage
            : uploadedImage?.url ||
              uploadedImage?.data?.url ||
              uploadedImage?.data?.publicUrl;

        if (!imageUrl) {
          throw new Error("Image upload did not return a valid URL.");
        }

        evidenceImageUrls.push(imageUrl);
      }

      const complaintData = {
        ...(orderId ? { orderId } : {}),
        type: complaintType,
        subject: String(selectedReason).slice(0, 200),
        description: details.trim(),
        evidenceImageUrls,
      };

      const response = await createComplaint(complaintData);

      setSuccess(
        response?.message || "Your complaint has been submitted successfully."
      );

      setDetails("");
      removePhoto();

    } catch (err) {
      console.error("Complaint submission error:", err);

      setError(
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Unable to submit complaint. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfaf4] font-sans text-gray-800 flex flex-col">

      <div className="max-w-6xl mx-auto w-full px-4 py-4 flex-grow">

        {/* Header */}
        <div className="mb-8 text-left">
          <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-2">
            Report a Problem
          </h1>

          <p className="text-sm text-gray-500">
            Tell us what went wrong with your delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Product Info */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center">

              <div className="w-16 h-16 bg-[#f4f6f4] rounded-lg border border-gray-100 flex items-center justify-center mr-4 flex-shrink-0 relative overflow-hidden">

                <div className="w-10 h-12 bg-white border border-gray-200 rounded-sm relative">
                  <div className="absolute top-0 left-0 right-0 h-2 bg-[#2e6b52]"></div>
                  <div className="absolute top-4 left-2 right-2 h-1 bg-[#a3c4b5]"></div>
                  <div className="absolute top-6 left-2 right-2 h-1 bg-[#a3c4b5]"></div>
                </div>

              </div>

              <div>
                <h3 className="font-bold text-gray-900 text-sm mb-1">
                  {productInfo.title}
                </h3>

                <p className="text-xs text-gray-500">
                  {productInfo.deliveryInfo}
                </p>
              </div>

            </div>

            {/* Problem Reasons */}
            <div>
              <h3 className="font-bold text-sm text-gray-900 mb-3">
                What went wrong?
              </h3>

              <div className="flex flex-wrap gap-2">
                {problemReasons.map((reason) => (
                  <button
                    type="button"
                    key={reason}
                    onClick={() => {
                      setSelectedReason(reason);
                      setError("");
                    }}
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

            {/* Photo Upload */}
            <div>

              <h3 className="font-bold text-sm text-gray-900 mb-1">
                Add photos{" "}
                <span className="text-gray-400 font-normal">
                  (required for spoiled items)
                </span>
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                Upload a photo from gallery or capture using camera.
                Maximum size 5 MB.
              </p>

              <input
                type="file"
                accept="image/*"
                ref={galleryRef}
                onChange={handlePhoto}
                className="hidden"
              />

              <input
                type="file"
                accept="image/*"
                capture="environment"
                ref={cameraRef}
                onChange={handlePhoto}
                className="hidden"
              />

              <div className="flex flex-wrap gap-3 mt-4">

                <button
                  type="button"
                  onClick={() => galleryRef.current?.click()}
                  className="w-14 h-14 bg-[#fdf8e7] border border-[#fdeec5] rounded-xl flex items-center justify-center cursor-pointer hover:bg-[#fff3cf] transition-colors"
                  title="Add from Gallery"
                >
                  <Image size={21} className="text-[#d97706]" />
                </button>

                <button
                  type="button"
                  onClick={() => cameraRef.current?.click()}
                  className="w-14 h-14 bg-white border border-gray-200 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                  title="Open Camera"
                >
                  <Camera size={21} className="text-gray-500" />
                </button>

                {selectedPhoto && (
                  <div className="relative w-14 h-14">

                    <img
                      src={selectedPhoto}
                      alt="Selected delivery issue"
                      className="w-full h-full object-cover rounded-xl border border-gray-200"
                    />

                    <button
                      type="button"
                      onClick={removePhoto}
                      className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center shadow"
                    >
                      <X size={13} />
                    </button>

                  </div>
                )}

              </div>

              <div className="flex gap-4 mt-3 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Image size={13} /> Gallery
                </span>

                <span className="flex items-center gap-1">
                  <Camera size={13} /> Camera
                </span>
              </div>

            </div>

            {/* Details */}
            <div>
              <h3 className="font-bold text-sm text-gray-900 mb-2">
                Details
              </h3>

              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                maxLength={2000}
                className="w-full border border-gray-200 rounded-2xl p-4 text-sm text-gray-700 bg-white focus:outline-none focus:border-[#2e6b52] focus:ring-1 focus:ring-[#2e6b52] transition-all resize-none shadow-sm"
                placeholder="Provide more details about the issue..."
              />

              <p className="text-xs text-gray-400 text-right mt-1">
                {details.length}/2000
              </p>
            </div>

          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">

              <div className="bg-[#eef2ff] rounded-xl p-4 flex items-start mb-4">

                <Check
                  size={18}
                  className="text-[#4f46e5] mt-0.5 mr-3 flex-shrink-0"
                />

                <p className="text-xs text-[#4338ca] leading-relaxed font-medium">
                  {reviewInfoMessage}
                </p>

              </div>

              {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-xs">
                  {success}
                </div>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-[#2e6b52] hover:bg-[#245542] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors shadow-sm"
              >
                {loading ? "Submitting..." : "Submit complaint"}
              </button>

            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-12 py-6 bg-[#fcfaf4]">

        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">

          <div className="mb-4 md:mb-0">
            <span className="font-semibold text-gray-700">
              {footerData.brand}
            </span>{" "}
            - {footerData.tagline}
          </div>

          <div className="flex space-x-4">
            {footerData.links.map((link, index) => (
              <React.Fragment key={index}>
                <a href="#" className="hover:text-gray-800">
                  {link}
                </a>

                {index !== footerData.links.length - 1 && (
                  <span>•</span>
                )}
              </React.Fragment>
            ))}
          </div>

        </div>
      </footer>

    </div>
  );
};

export default ReportProblem;
