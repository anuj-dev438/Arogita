
import React, { useState } from 'react';
import { ArrowLeft, UserPlus, User, Mail, ShieldCheck } from 'lucide-react';

const InviteStaff = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    scope: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError('');

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      if (onSubmit) {
        await onSubmit(formData);
      }

      setFormData({
        name: '',
        email: '',
        role: '',
        scope: '',
      });

    } catch (err) {
      console.error('Invitation failed:', err);
      setError(
        err?.response?.data?.message ||
        err?.message ||
        'Unable to send staff invitation.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full bg-white border border-[#E2E0D8] rounded-lg px-4 py-3 text-sm text-[#1A4331] placeholder-[#9A9F95] outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all';

  const labelClass =
    'block text-sm font-medium text-[#34483B] mb-2';

  return (
    <div className="min-h-screen bg-[#FCFBF7] font-sans text-[#1B4332] pb-10">

      <div className="max-w-5xl mx-auto">

        {/* Header */}
      
<div className="flex items-center gap-3 mb-7 -mt-7">
          <div>
            <h1 className="!text-3xl font-medium tracking-tight !mb-2 !text-[#1A4331] text-left">
              Invite staff
            </h1>

            <p className="text-sm text-[#6B7267] mt-1">
              Add a new team member and assign their access permissions.
            </p>
          </div>

        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit}>

          <div className="bg-white border border-[#E6E4DC] rounded-xl shadow-sm overflow-hidden">

            {/* Card Header */}
            <div className="px-6 py-5 border-b border-[#EFECE4] flex items-center gap-3">

              <div className="w-11 h-11 rounded-xl bg-[#E5F2E8] flex items-center justify-center">
                <UserPlus className="text-[#1B4332]" size={21} />
              </div>

              <div>
                <h2 className="text-lg font-semibold !text-[#1A4331] text-left">
                  Staff information
                </h2>

                <p className="text-xs text-[#7A8076] mt-1">
                  Enter the details of your new staff member.
                </p>
              </div>

            </div>

            {/* Form Body */}
            <div className="p-6">

              <div className=" grid grid-cols-1 md:grid-cols-2 gap-6 text-left">

                {/* Full Name */}
                <div>
                  <label className={labelClass}>
                    Full name <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <User
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C9288]"
                    />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter full name"
                      className={`${inputClass} pl-10`}
                      required
                      minLength={2}
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className={labelClass}>
                    Email address <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C9288]"
                    />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      className={`${inputClass} pl-10`}
                      required
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className={labelClass}>
                    Staff role <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select staff role</option>
                    <option value="ADMIN">Admin</option>
                    <option value="OPERATIONS_MANAGER">
                      Operations Manager
                    </option>
                    <option value="SUPPORT">Support</option>
                    <option value="FINANCE">Finance</option>
                    <option value="INVENTORY_MANAGER">
                      Inventory Manager
                    </option>
                  </select>
                </div>

                {/* Scope */}
                <div>
                  <label className={labelClass}>
                    Access scope <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="scope"
                    value={formData.scope}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select access scope</option>
                    <option value="FULL_ACCESS">Full Access</option>
                    <option value="ORDERS">Orders</option>
                    <option value="CUSTOMERS">Customers</option>
                    <option value="FINANCE">Finance</option>
                    <option value="INVENTORY">Inventory</option>
                    <option value="SUPPORT">Support</option>
                  </select>
                </div>

              </div>

              {/* Access Information */}
              <div className="mt-7 p-4 bg-[#F5F7F1] border border-[#E6EAE0] rounded-lg flex gap-3">

                <ShieldCheck
                  size={20}
                  className="text-[#1B4332] shrink-0 mt-0.5"
                />

                <div>
                  <h3 className="text-sm font-semibold text-left text-[#1B4332]">
                    Access permissions
                  </h3>

                  <p className="text-xs text-[#6B7267] mt-1 leading-relaxed">
                    Staff access should be assigned according to their
                    responsibilities. Only provide permissions required
                    for their work.
                  </p>
                </div>

              </div>

            </div>

            {/* Footer */}
            {error && (
              <div className="mx-6 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="px-6 py-4 bg-[#FAF9F5] border-t border-[#EFECE4] flex flex-col-reverse sm:flex-row justify-end gap-3">

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg border border-[#DEDCD3] bg-white text-[#34483B] text-sm font-medium hover:bg-[#F5F4EE] transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                <UserPlus size={16} />
                {loading ? 'Sending...' : 'Send invitation'}
              </button>

            </div>

          </div>

        </form>

      </div>
    </div>
  );
};

export default InviteStaff;
