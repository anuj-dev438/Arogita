
import React, { useEffect, useState } from "react";
import { FaRegCircleUser, FaRegUser } from "react-icons/fa6";
import apiRequest from "../../services/api";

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

  useEffect(() => {
    fetchProfile();
  }, []);

  // GET profile from backend
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/users/profile");
      const userData = response?.data;

      if (!userData) {
        throw new Error("Profile data not received from server.");
      }

      setUser(userData);

      setForm({
        name: userData.name || "",
        phone: userData.phone || "",
        dateOfBirth: userData.customerProfile?.dateOfBirth
          ? String(userData.customerProfile.dateOfBirth).slice(0, 10)
          : "",
      });
    } catch (err) {
      setError(err.message || "Unable to load personal details.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // PATCH profile to backend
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

      await apiRequest("/users/profile", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      await fetchProfile();

      setEditing(false);
      setSuccess("Personal details updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update personal details.");
    } finally {
      setSaving(false);
    }
  };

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

  const initials = form.name
    ? form.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "U";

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
          onClick={fetchProfile}
          className="bg-[#2e7d32] text-white px-5 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcf9f2] flex justify-center font-sans text-gray-900">
      <div className="w-full max-w-6xl p-4 md:p-6 flex flex-col">

        <header className="mb-8 text-left">
          <h1 className="!text-3xl font-bold !text-[#1b462e] !mb-2">
            Personal details
          </h1>
          <p className="text-gray-500 text-sm">
            View and manage your personal information.
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl bg-green-50 border border-green-200 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Personal Information */}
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
  title="Enter a valid 10-digit Indian mobile number, with optional +91"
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
                        Email address
                      </label>
                      <input
                        type="email"
                        value={user.email || ""}
                        readOnly
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-500 cursor-not-allowed"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Email cannot be changed from this API.
                      </p>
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
              </div>
            </div>

            {/* Profile Summary */}
            <div className="flex flex-col gap-4">

              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <div className="flex items-center gap-4 mb-4">

                  <div className="w-14 h-14 bg-[#e6f0eb] text-[#2e7d32] rounded-full flex items-center justify-center text-xl font-bold">
                    {initials || <FaRegCircleUser />}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-gray-800 break-words">
                      {user.name || "Customer"}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Customer account
                    </p>
                  </div>

                </div>

                <span className="inline-block bg-[#e6f0eb] text-[#2e7d32] text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {user.status || "Active"}
                </span>
              </div>

              <div className="bg-[#e6f0eb] rounded-2xl p-4 flex items-start gap-3">
                <FaRegUser className="text-gray-600 mt-0.5 shrink-0" />
                <p className="text-xs text-gray-700 leading-relaxed font-medium">
                  Keep your personal information up to date so we can provide
                  accurate delivery and account support.
                </p>
              </div>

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

        <footer className="mt-16 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 gap-4">
          <div>Aarogita Milk</div>
          <div>Freshness delivered to your doorstep</div>
        </footer>

      </div>
    </div>
  );
};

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
