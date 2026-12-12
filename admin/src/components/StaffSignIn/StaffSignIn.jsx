
import React, { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { staffAuthContent } from '../../Data/staffAuthData';
import { useNavigate } from 'react-router-dom';

import { adminLogin } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

const StaffSignIn = ({ onForgotPassword }) => {
  const { brand, form } = staffAuthContent;

  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      console.log('Calling Admin Login API...');

      const admin = await adminLogin(normalizedEmail, password);

      if (admin.role !== 'ADMIN') {
        throw new Error('Access denied! Admin account required.');
      }

      setUser(admin);
      navigate('/dashboard', { replace: true });

    } catch (err) {
      console.error('Admin Login Error:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 font-sans">

      {/* Left Brand Panel */}
      <div className="lg:col-span-5 bg-[#1B4332] text-white p-8 sm:p-12 flex flex-col justify-between relative">

        <div>
          <div className="w-16 h-16 bg-white rounded-2xl p-1.5 shadow-sm flex items-center justify-center overflow-hidden">
            <img
              src={brand.logoUrl}
              alt={brand.logoAlt}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.nextSibling) {
                  e.currentTarget.nextSibling.style.display = 'flex';
                }
              }}
            />

            <div className="hidden flex-col items-center justify-center text-center leading-none">
              <span className="text-[11px] font-bold text-[#D97724]">
                आरोगिता
              </span>
              <span className="text-[7px] text-[#1B4332] mt-0.5">
                Aarogita
              </span>
            </div>
          </div>
        </div>

        <div className="my-12 lg:my-0 max-w-xs">
          <h1 className="text-4xl sm:text-[42px] !mb-1 font-normal tracking-tight text-white leading-tight">
            {brand.name}
          </h1>

          <p className="text-xl sm:text-2xl font-normal text-[#E8EFEA] mt-1">
            {brand.workspaceTitle}
          </p>

          <div className="w-10 h-[3px] bg-[#E2B93B] rounded-full my-7" />

          <p className="text-xs sm:text-sm text-[#C7D4CC] leading-relaxed">
            {brand.tagline}
          </p>
        </div>

        <div className="hidden lg:block h-8" />
      </div>

      {/* Right Sign-in Form Panel */}
      <div className="lg:col-span-7 bg-[#FCFBF7] flex items-center justify-center p-6 sm:p-12">

        <div className="w-full max-w-[380px]">

          <div className="mb-6 text-left">
            <h2 className="text-2xl sm:text-[28px] font-medium tracking-tight !text-[#1A4331]">
              {form.heading}
            </h2>

            <p className="text-xs text-[#6B7267] mt-1.5">
              {form.subheading}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Email */}
            <div>
              <label
                htmlFor="work-email"
                className="block text-xs font-semibold text-[#1A4331] text-left mb-1.5"
              >
                {form.emailLabel}
              </label>

              <input
                id="work-email"
                type="email"
                required
                placeholder={form.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                disabled={loading}
                className="w-full bg-white border border-[#E2E0D8] rounded-lg px-3.5 py-2.5 text-xs text-[#1A4331] placeholder-[#9AA096] focus:outline-none focus:border-[#1B4332] transition-colors disabled:opacity-60"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="staff-password"
                className="block text-xs font-semibold text-[#1A4331] text-left mb-1.5"
              >
                {form.passwordLabel}
              </label>

              <div className="relative">
                <input
                  id="staff-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={form.passwordPlaceholder}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full bg-white border border-[#E2E0D8] rounded-lg pl-3.5 pr-10 py-2.5 text-xs text-[#1A4331] placeholder-[#9AA096] focus:outline-none focus:border-[#1B4332] transition-colors disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7267] hover:text-[#1A4331] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <Unlock className="w-3.5 h-3.5" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end pt-0.5">
              <button
                type="button"
                onClick={onForgotPassword}
                disabled={loading}
                className="text-[11px] font-semibold text-[#1A4331] hover:underline cursor-pointer disabled:opacity-60"
              >
                {form.forgotPasswordText}
              </button>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg px-3 py-3"
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1B4332] hover:bg-[#143326] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-medium py-3 rounded-lg transition-colors cursor-pointer mt-2"
            >
              {loading ? 'Signing in...' : form.submitButtonText}
            </button>

          </form>

          <p className="text-[11px] text-[#6B7267] mt-5">
            {form.footerNote}
          </p>

        </div>
      </div>
    </div>
  );
};

export default StaffSignIn;
