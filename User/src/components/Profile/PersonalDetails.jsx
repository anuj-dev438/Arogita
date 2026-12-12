
import React, { useEffect, useRef, useState } from "react";
import {
  FaRegCircleUser,
  FaRegUser,
  FaCamera,
} from "react-icons/fa6";

import { userProfileAPI } from "../../services/api";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const InfoRow = ({ label, value }) => (
  <div className="mb-5 last:mb-0">
    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
      {label}
    </p>

    <p className="text-[15px] font-semibold text-gray-800">
      {value || "Not provided"}
    </p>
  </div>
);

const getAvatarUrl = (data) => {
  if (!data || typeof data !== "object") return "";

  const possibleFields = [
    data.avatarUrl,
    data.avatar,
    data.profileImage,
    data.profilePicture,
    data.imageUrl,
    data.photoUrl,
    data.url,
  ];

  return (
    possibleFields.find(
      (value) => typeof value === "string" && value.trim()
    ) || ""
  );
};

// ==========================================
// MAIN COMPONENT
// ==========================================

const PersonalDetails = () => {
  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    dateOfBirth: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Avatar states
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAvatar, setDeletingAvatar] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  // Email states
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [requestingEmailOtp, setRequestingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);
  const [cancellingEmail, setCancellingEmail] = useState(false);

  const fileInputRef = useRef(null);

  // ==========================================
  // GET PROFILE
  // ==========================================

  const fetchProfile = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const response = await userProfileAPI.getProfile();

      const userData = response?.data;

      if (!userData) {
        throw new Error("Profile data not received from server.");
      }

      const avatar = getAvatarUrl(userData);

      setUser({
        ...userData,
        avatarUrl: avatar,
      });

      setAvatarLoadError(false);

      setForm({
        name: userData.name || "",
        phone: userData.phone || "",
        dateOfBirth: userData.customerProfile?.dateOfBirth
          ? String(userData.customerProfile.dateOfBirth).slice(0, 10)
          : "",
      });
    } catch (err) {
      console.error("PROFILE ERROR:", err);
      setError(err.message || "Unable to load personal details.");
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // ==========================================
  // AVATAR PREVIEW
  // ==========================================

  useEffect(() => {
    if (!selectedAvatar) {
      setAvatarPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedAvatar);

    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedAvatar]);

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==========================================
  // SELECT AVATAR
  // ==========================================

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");

      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile photo size must be less than 5 MB.");

      e.target.value = "";
      return;
    }

    setAvatarLoadError(false);
    setSelectedAvatar(file);
  };

  // ==========================================
  // UPLOAD AVATAR TO BACKEND
  // ==========================================

  const handleAvatarUpload = async () => {
    if (!selectedAvatar) {
      setError("Please select a profile photo first.");
      return;
    }

    try {
      setUploadingAvatar(true);
      setError("");
      setSuccess("");

      // Actual backend multipart upload
      const response = await userProfileAPI.uploadAvatar(
        selectedAvatar
      );

      console.log("AVATAR UPLOAD RESPONSE:", response);

      const uploadedAvatar = getAvatarUrl(response?.data);

      if (uploadedAvatar) {
        setUser((prev) => ({
          ...prev,
          avatarUrl: uploadedAvatar,
        }));
      }

      // Refresh profile from backend
      await fetchProfile(false);

      setSelectedAvatar(null);
      setAvatarLoadError(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess(
        response?.message ||
          "Profile photo uploaded successfully."
      );
    } catch (err) {
      console.error("AVATAR UPLOAD ERROR:", err);

      setError(
        err.message || "Unable to upload profile photo."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  // ==========================================
  // DELETE AVATAR FROM BACKEND
  // ==========================================

  const handleAvatarDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?"
    );

    if (!confirmed) return;

    try {
      setDeletingAvatar(true);
      setError("");
      setSuccess("");

      await userProfileAPI.deleteAvatar();

      setUser((prev) => ({
        ...prev,
        avatarUrl: "",
      }));

      setSelectedAvatar(null);
      setAvatarPreview("");
      setAvatarLoadError(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess("Profile photo removed successfully.");
    } catch (err) {
      console.error("AVATAR DELETE ERROR:", err);

      setError(
        err.message || "Unable to remove profile photo."
      );
    } finally {
      setDeletingAvatar(false);
    }
  };

  // ==========================================
  // CANCEL AVATAR SELECTION
  // ==========================================

  const handleCancelAvatar = () => {
    setSelectedAvatar(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setError("");
    setSuccess("");
  };

  // ==========================================
  // UPDATE PERSONAL DETAILS
  // ==========================================

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        name: form.name.trim(),
        ...(form.phone.trim() && {
          phone: form.phone.trim(),
        }),
        ...(form.dateOfBirth && {
          dateOfBirth: form.dateOfBirth,
        }),
      };

      const response = await userProfileAPI.updateProfile(
        payload
      );

      console.log("PROFILE UPDATE RESPONSE:", response);

      await fetchProfile(false);

      setEditing(false);

      setSuccess(
        response?.message ||
          "Personal details updated successfully."
      );
    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);

      setError(
        err.message || "Unable to update personal details."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // REQUEST EMAIL CHANGE OTP
  // ==========================================

  const handleRequestEmailOtp = async () => {
    const email = newEmail.trim().toLowerCase();

    if (!email) {
      setError("Please enter your new email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (email === user?.email?.trim().toLowerCase()) {
      setError(
        "New email must be different from your current email."
      );
      return;
    }

    if (requestingEmailOtp) return;

    try {
      setRequestingEmailOtp(true);
      setError("");
      setSuccess("");

      const response = await userProfileAPI.requestEmailChange({
        newEmail: email,
      });

      console.log("EMAIL REQUEST RESPONSE:", response);

      setNewEmail(email);
      setOtp("");
      setEmailOtpSent(true);

      setSuccess(
        response?.data?.message ||
          response?.message ||
          `Verification OTP sent to ${email}.`
      );
    } catch (err) {
      console.error("EMAIL OTP REQUEST ERROR:", err);

      setError(
        err.message || "Unable to send email verification OTP."
      );
    } finally {
      setRequestingEmailOtp(false);
    }
  };

  // ==========================================
  // VERIFY EMAIL OTP
  // ==========================================

  const handleVerifyEmailOtp = async () => {
    const enteredOtp = otp.trim();
    const email = newEmail.trim().toLowerCase();

    if (!/^\d{6}$/.test(enteredOtp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    if (verifyingEmailOtp) return;

    try {
      setVerifyingEmailOtp(true);
      setError("");
      setSuccess("");

      const response = await userProfileAPI.verifyEmailChange({
        otp: enteredOtp,
        newEmail: email,
      });

      console.log("EMAIL VERIFY RESPONSE:", response);

      setEmailOtpSent(false);
      setNewEmail("");
      setOtp("");

      await fetchProfile(false);

      setSuccess(
        response?.data?.message ||
          response?.message ||
          "Email address verified and updated successfully."
      );
    } catch (err) {
      console.error("EMAIL OTP VERIFICATION ERROR:", err);

      setError(
        err.message || "Invalid OTP or email verification failed."
      );
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  // ==========================================
  // CANCEL PENDING EMAIL CHANGE
  // ==========================================

  const handleCancelEmailChange = async () => {
    if (cancellingEmail) return;

    try {
      setCancellingEmail(true);
      setError("");
      setSuccess("");

      await userProfileAPI.cancelEmailChange();

      setEmailOtpSent(false);
      setNewEmail("");
      setOtp("");

      await fetchProfile(false);

      setSuccess("Pending email change cancelled successfully.");
    } catch (err) {
      console.error("CANCEL EMAIL ERROR:", err);

      setError(
        err.message || "Unable to cancel pending email change."
      );
    } finally {
      setCancellingEmail(false);
    }
  };

  // ==========================================
  // CANCEL PROFILE EDITING
  // ==========================================

  const handleCancel = () => {
    setForm({
      name: user?.name || "",
      phone: user?.phone || "",
      dateOfBirth: user?.customerProfile?.dateOfBirth
        ? String(user.customerProfile.dateOfBirth).slice(0, 10)
        : "",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  // ==========================================
  // INITIALS
  // ==========================================

  const initials = form.name
    ? form.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "U";

  const displayedAvatar = avatarPreview || user?.avatarUrl || "";

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcf9f2] flex items-center justify-center">
        <p className="text-gray-600 font-medium">
          Loading personal details...
        </p>
      </div>
    );
  }

  if (!user && error) {
    return (
      <div className="min-h-screen bg-[#fcf9f2] flex flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => fetchProfile()}
          className="bg-[#2e7d32] text-white px-5 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="min-h-screen bg-[#fcf9f2] flex justify-center font-sans text-gray-900">
      <div className="w-full max-w-6xl p-4 md:p-6 flex flex-col">

        {/* HEADER */}
        <header className="mb-8 text-left">
          <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-2">
            Personal details
          </h1>

          <p className="text-gray-500 text-sm">
            View and manage your personal information.
          </p>
        </header>

        {/* ERROR */}
        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div className="mb-5 rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* PERSONAL INFORMATION */}
            <div className="md:col-span-2">
              <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 text-left">

                <h2 className="text-lg font-bold !text-[#1b462e] mb-6">
                  Basic information
                </h2>

                {editing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <Field
                      label="Full name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      minLength={2}
                      maxLength={100}
                    />

                    <Field
                      label="Mobile number"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      type="tel"
                      pattern="^(\\+91)?[6-9][0-9]{9}$"
                      title="Enter a valid Indian mobile number"
                      placeholder="9876543210"
                    />

                    <Field
                      label="Date of birth"
                      name="dateOfBirth"
                      type="date"
                      value={form.dateOfBirth}
                      onChange={handleChange}
                      max={new Date().toISOString().slice(0, 10)}
                    />

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Current email address
                      </label>

                      <input
                        type="email"
                        value={user.email || ""}
                        readOnly
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 cursor-not-allowed"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <InfoRow label="Full name" value={user.name} />

                    <InfoRow label="Mobile number" value={user.phone} />

                    <InfoRow label="Email address" value={user.email} />

                    <InfoRow
                      label="Date of birth"
                      value={
                        user.customerProfile?.dateOfBirth
                          ? String(user.customerProfile.dateOfBirth).slice(0, 10)
                          : ""
                      }
                    />
                  </>
                )}

                {/* EMAIL CHANGE */}
                <div className="mt-7 pt-6 border-t border-gray-100">

                  <h3 className="text-base font-bold text-[#1b462e] mb-2">
                    Change email address
                  </h3>

                  <p className="text-xs text-gray-500 mb-4">
                    Your current email:{" "}
                    <span className="font-semibold text-gray-700">
                      {user.email || "Not provided"}
                    </span>
                  </p>

                  {!emailOtpSent ? (
                    <div className="flex flex-col sm:flex-row gap-3">

                      <input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleRequestEmailOtp();
                          }
                        }}
                        placeholder="Enter your new email address"
                        className="flex-1 min-w-0 rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2e7d32] focus:ring-2 focus:ring-green-100"
                      />

                      <button
                        type="button"
                        onClick={handleRequestEmailOtp}
                        disabled={requestingEmailOtp || !newEmail.trim()}
                        className="px-5 py-3 bg-[#2e7d32] text-white rounded-xl text-sm font-semibold hover:bg-[#256328] disabled:opacity-60 whitespace-nowrap"
                      >
                        {requestingEmailOtp
                          ? "Sending OTP..."
                          : "Change email"}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">

                      <div className="rounded-xl bg-green-50 border border-green-100 p-3">
                        <p className="text-sm text-green-800">
                          OTP has been sent to <strong>{newEmail}</strong>.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                          Enter 6-digit OTP
                        </label>

                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          value={otp}
                          onChange={(e) =>
                            setOtp(
                              e.target.value.replace(/\D/g, "").slice(0, 6)
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleVerifyEmailOtp();
                            }
                          }}
                          placeholder="Enter OTP"
                          className="w-full sm:max-w-xs rounded-xl border border-gray-300 px-4 py-3 text-sm tracking-[0.3em] outline-none focus:border-[#2e7d32] focus:ring-2 focus:ring-green-100"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2">

                        <button
                          type="button"
                          onClick={handleVerifyEmailOtp}
                          disabled={verifyingEmailOtp || otp.length !== 6}
                          className="px-5 py-3 bg-[#2e7d32] text-white rounded-xl text-sm font-semibold hover:bg-[#256328] disabled:opacity-60"
                        >
                          {verifyingEmailOtp
                            ? "Verifying..."
                            : "Verify OTP"}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelEmailChange}
                          disabled={verifyingEmailOtp || cancellingEmail}
                          className="px-5 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-60"
                        >
                          {cancellingEmail ? "Cancelling..." : "Cancel"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* PROFILE SUMMARY */}
            <div className="flex flex-col gap-4">

              <div className="bg-white border border-gray-200 rounded-2xl p-6">

                <div className="flex items-center gap-4 mb-4">

                  <div className="relative shrink-0">

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar || deletingAvatar}
                      title="Change profile photo"
                      className="relative w-16 h-16 rounded-full bg-[#e6f0eb] text-[#2e7d32] flex items-center justify-center text-xl font-bold overflow-hidden border-2 border-[#e6f0eb] hover:border-[#2e7d32] transition-all disabled:opacity-60"
                    >
                      {displayedAvatar && !avatarLoadError ? (
                        <img
                          key={displayedAvatar}
                          src={displayedAvatar}
                          alt="Profile"
                          className="w-full h-full object-cover"
                          onLoad={() => setAvatarLoadError(false)}
                          onError={() => setAvatarLoadError(true)}
                        />
                      ) : (
                        initials || <FaRegCircleUser />
                      )}

                      <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#2e7d32] text-white flex items-center justify-center border-2 border-white">
                        <FaCamera className="text-[10px]" />
                      </span>
                    </button>
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-gray-800 break-words">
                      {user.name || "Customer"}
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      Customer account
                    </p>

                    <p className="text-[10px] text-[#2e7d32] mt-1">
                      Click photo to change
                    </p>
                  </div>
                </div>

                {/* FILE INPUT */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarSelect}
                  className="hidden"
                />

                {/* SELECTED PHOTO */}
                {selectedAvatar && (
                  <div className="mb-4">

                    <p className="text-xs text-gray-500 mb-2 break-all">
                      Selected: {selectedAvatar.name}
                    </p>

                    <div className="flex gap-2">

                      <button
                        type="button"
                        onClick={handleAvatarUpload}
                        disabled={uploadingAvatar}
                        className="text-xs font-semibold px-3 py-2 rounded-lg bg-[#2e7d32] text-white hover:bg-[#256328] disabled:opacity-50"
                      >
                        {uploadingAvatar
                          ? "Uploading..."
                          : "Upload photo"}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelAvatar}
                        disabled={uploadingAvatar}
                        className="text-xs font-semibold px-3 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* DELETE PHOTO */}
                {user.avatarUrl && !selectedAvatar && (
                  <button
                    type="button"
                    onClick={handleAvatarDelete}
                    disabled={deletingAvatar || uploadingAvatar}
                    className="text-xs font-semibold px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 mb-4"
                  >
                    {deletingAvatar
                      ? "Removing..."
                      : "Remove photo"}
                  </button>
                )}

                <p className="text-[11px] text-gray-400 mb-4">
                  JPG, PNG or WEBP. Maximum size 5 MB.
                </p>

                <span className="inline-block bg-[#e6f0eb] text-[#2e7d32] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {user.status || "Active"}
                </span>
              </div>

              {/* INFORMATION */}
              <div className="bg-[#e6f0eb] rounded-2xl p-4 flex items-start gap-3">

                <FaRegUser className="text-gray-600 mt-0.5 shrink-0" />

                <p className="text-xs text-gray-700 leading-relaxed font-medium">
                  Keep your personal information up to date so we can provide
                  accurate delivery and account support.
                </p>
              </div>

              {/* EDIT / SAVE */}
              {!editing ? (
                <button
                  type="button"
                  onClick={() => {
                    setSuccess("");
                    setError("");
                    setEditing(true);
                  }}
                  className="w-full py-3.5 bg-[#2e7d32] text-white rounded-xl text-sm font-semibold hover:bg-[#256328] transition-colors shadow-sm"
                >
                  Edit personal details
                </button>
              ) : (
                <div className="flex flex-col gap-3">

                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3.5 bg-[#2e7d32] text-white rounded-xl text-sm font-semibold hover:bg-[#256328] disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="w-full py-3.5 bg-white border border-gray-300 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </form>

        {/* FOOTER */}
        <footer className="mt-16 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 gap-4">
          <div>Aarogita Milk</div>
          <div>Freshness delivered to your doorstep</div>
        </footer>
      </div>
    </div>
  );
};

// ==========================================
// REUSABLE FIELD COMPONENT
// ==========================================

const Field = ({
  label,
  name,
  value,
  onChange,
  type = "text",
  ...props
}) => (
  <div>
    <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
      {label}
    </label>

    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      {...props}
      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#2e7d32] focus:ring-2 focus:ring-green-100"
    />
  </div>
);

export default PersonalDetails;
