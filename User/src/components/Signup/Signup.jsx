
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Leaf, Calendar } from "lucide-react";

import logo from "/Images/logo2.png";
import { authAPI } from "../../services/api";

export default function Signup() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Separate visibility states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [agree, setAgree] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputCls =
    "w-full h-[42px] rounded-lg border border-[#E5E7EB] bg-white px-3 pr-10 text-sm text-[#1A1A1A] outline-none placeholder:text-gray-400 focus:border-[#2F6A4D] focus:ring-1 focus:ring-[#2F6A4D]";

  const labelCls =
    "mb-1.5 block text-[12px] font-bold uppercase tracking-wider text-[#4B5563]";

  const handleChange = (e) => {
    setError("");

    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.fullName.trim().length < 2) {
      return setError("Name must be at least 2 characters.");
    }

    const phone = form.mobile.trim();

    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
      return setError("Please enter a valid mobile number.");
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      return setError("Please enter a valid email address.");
    }

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/;

    if (!passwordRegex.test(form.password)) {
      return setError(
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter and one number."
      );
    }

    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match.");
    }

    if (!agree) {
      return setError("Please accept Terms & Conditions.");
    }

    try {
      setLoading(true);

      const payload = {
        name: form.fullName.trim(),
        phone,
        password: form.password,
        confirmPassword: form.confirmPassword,
        agreeTerms: agree,
        ...(form.email.trim() && {
          email: form.email.trim(),
        }),
      };

      const response = await authAPI.register(payload);

      if (response.success) {
        navigate("/verification", {
          state: {
            phone,
            purpose: "PHONE_VERIFICATION",
            otpDelivery: response.data?.otpDelivery,
          },
        });
      } else {
        setError(response.message || "Registration failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#F7F8F6] font-sans text-gray-800">

      {/* HEADER */}
      <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2">
          <img
            src={logo}
            alt="Aarogita"
            className="h-9 w-9 object-contain"
          />
          <span className="text-sm font-bold text-[#F26522]">
            आरोगिता
          </span>
        </div>

        <span className="text-sm font-bold text-[#1A1A1A]">
          Aarogita
        </span>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto grid w-full max-w-[1250px] flex-1 grid-cols-1 items-start gap-6 px-4 py-8 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">

        {/* LEFT BRANDING PANEL */}
        <section className="hidden min-h-full flex-col justify-start rounded-2xl bg-[#E8F0E9] px-8 py-5 text-center lg:flex">
          <div className="flex flex-col items-center">
            <img
              src={logo}
              alt="Aarogita Logo"
              className="mb-2 h-[95px] w-[110px] object-contain"
            />

            <h2 className="text-center text-[20px] font-bold leading-7 !text-[#0B3D27]">
              Freshness, delivered daily.
            </h2>

            <p className="mt-2 max-w-sm text-xs leading-5 text-[#6B7280]">
              Your dairy routine, subscriptions and deliveries,
              together in one place.
            </p>
          </div>

          <div className="mx-auto mt-8 w-full max-w-sm space-y-6">
            <div className="flex items-center gap-3 text-left">
              <Leaf className="h-5 w-5 shrink-0 text-[#1A1A1A]" />
              <div>
                <h3 className="text-sm font-bold text-[#1A1A1A]">
                  Fresh dairy
                </h3>
                <p className="text-xs text-[#6B7280]">
                  Milk and your kitchen favourites
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-left">
              <Calendar className="h-5 w-5 shrink-0 text-[#1A1A1A]" />
              <div>
                <h3 className="text-sm font-bold text-[#1A1A1A]">
                  Your routine
                </h3>
                <p className="text-xs text-[#6B7280]">
                  Plans, pause dates and daily updates
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SIGNUP FORM */}
        <section className="flex w-full flex-col justify-start px-1 py-0 sm:px-4 lg:px-8">

          <div className="mb-5 text-left">
            <h2 className="mb-2 !text-lg !font-extrabold !leading-7 !text-[#17452F] sm:!text-xl">
              Create your account
            </h2>

            <p className="text-xs leading-5 text-[#6B7280] sm:text-sm">
              Join Aarogita for fresh goodness, every day.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>

            {/* ERROR */}
            {error && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            {/* FULL NAME */}
            <div className="mb-3 text-left">
              <label htmlFor="fullName" className={labelCls}>
                Full Name
              </label>

              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
                className={inputCls}
              />
            </div>

            {/* MOBILE */}
            <div className="mb-3 text-left">
              <label htmlFor="mobile" className={labelCls}>
                Mobile Number
              </label>

              <input
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="tel"
                maxLength={16}
                placeholder="+91 Enter mobile number"
                value={form.mobile}
                onChange={handleChange}
                autoComplete="tel"
                required
                className={inputCls}
              />
            </div>

            {/* EMAIL */}
            <div className="mb-3 text-left">
              <label htmlFor="email" className={labelCls}>
                Email Address (Optional)
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                className={inputCls}
              />
            </div>

            {/* PASSWORD */}
            <div className="mb-3 text-left">
              <label htmlFor="password" className={labelCls}>
                Create Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  className={inputCls}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#526B5B] hover:text-[#245A43]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div className="mb-4 text-left">
              <label htmlFor="confirmPassword" className={labelCls}>
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                  className={inputCls}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((prev) => !prev)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#526B5B] hover:text-[#245A43]"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* TERMS */}
            <label className="mb-5 flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="h-4 w-4 shrink-0 accent-[#2F6A4D]"
              />

              <span className="text-xs font-medium text-[#1A1A1A]">
                I agree to the Terms & Conditions
              </span>
            </label>

            {/* CREATE ACCOUNT */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#357A5E] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#2a634a] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

            {/* LOGIN */}
            <p className="mt-5 text-xs text-[#6B7280]">
              Already have an account?{" "}
              <Link
                to="/Login2"
                className="font-bold text-[#2F6A4D] hover:underline"
              >
                Log in
              </Link>
            </p>

          </form>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="flex min-h-[45px] shrink-0 flex-col items-center justify-center gap-2 border-t border-[#E5E7EB] bg-white px-4 py-3 text-[10px] font-medium text-[#9CA3AF] sm:flex-row sm:justify-between sm:px-6 lg:px-10">
        <p>Aarogita - Freshness, delivered daily.</p>

        <div className="flex items-center gap-3">
          <a href="/help" className="hover:text-gray-600">
            Help & support
          </a>

          <span>•</span>

          <a href="/privacy" className="hover:text-gray-600">
            Privacy
          </a>
        </div>
      </footer>

    </div>
  );
}
