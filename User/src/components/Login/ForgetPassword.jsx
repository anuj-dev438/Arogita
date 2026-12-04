
import { useState } from "react";
import logo from "/Images/logo2.png";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../../services/api";

const LeafIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="#1f5136" strokeWidth="1.6" strokeLinecap="round"
    strokeLinejoin="round" className="mt-0.5 shrink-0">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </svg>
);

const CalendarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="#1f5136" strokeWidth="1.6" strokeLinecap="round"
    strokeLinejoin="round" className="mt-0.5 shrink-0">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
    <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
  </svg>
);

const LockIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none"
    stroke="#1f5136" strokeWidth="1.6" strokeLinecap="round"
    strokeLinejoin="round">
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    <path d="M12 15v2" />
  </svg>
);

const PhoneIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
    stroke="#7d8a82" strokeWidth="1.8" strokeLinecap="round"
    strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z" />
  </svg>
);

export default function ForgotPassword() {
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await authAPI.forgotPassword({
        phone: mobile,
      });

      if (response.success === false) {
        throw new Error(
          response.message || "Unable to send reset OTP"
        );
      }

      navigate("/verification", {
        state: {
          phone: mobile,
          purpose: "PASSWORD_RESET",
        },
      });

    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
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

      {/* MAIN */}
      <main className="mx-auto grid min-h-0 w-full max-w-[1250px] flex-1 grid-cols-1 items-start gap-5 px-4 py-6 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">

        {/* LEFT PANEL */}
        <section className="hidden min-h-[500px] flex-col justify-start rounded-2xl bg-[#E8F0E9] px-8 py-6 text-center lg:flex">

          <div className="flex flex-col items-center">

            <img
              src={logo}
              alt="Aarogita Logo"
              className="mb-2 h-[95px] w-[110px] object-contain"
            />

            <h2 className="text-center text-[20px] font-bold leading-7 !text-[#0B3D27]">
              Freshness, delivered daily.
            </h2>

            <p className="max-w-sm text-xs leading-4 text-[#6B7280]">
              Your dairy routine, subscriptions and deliveries,
              together in one place.
            </p>

          </div>

          {/* FEATURES */}
          <div className="mx-auto mt-12 w-full max-w-sm space-y-4">

            <div className="flex items-center gap-3 text-left">
              <LeafIcon />

              <div>
                <h3 className="text-[14px] font-bold text-[#1A1A1A]">
                  Fresh dairy
                </h3>

                <p className="text-[11px] text-[#6B7280]">
                  Milk and your kitchen favourites
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-left">
              <CalendarIcon />

              <div>
                <h3 className="text-[14px] font-bold text-[#1A1A1A]">
                  Your routine
                </h3>

                <p className="text-[11px] text-[#6B7280]">
                  Plans, pause dates and daily updates
                </p>
              </div>
            </div>

          </div>

        </section>

        {/* RIGHT PANEL */}
        <section className="flex min-h-0 flex-col justify-center px-2 py-4 sm:px-8 lg:px-12">

          {/* LOCK BANNER */}
          <div className="flex h-[114px] items-center justify-center rounded-[18px] bg-[#e6efe9]">

            <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#d3e3d9]">
              <LockIcon />
            </div>

          </div>

          {/* FORGOT PASSWORD FORM */}
          <form onSubmit={handleSubmit} className="w-full">

            <div className="mb-[42px] flex flex-col gap-0">

              <h1 className="m-0 block text-left !text-[22px] !font-semibold !leading-[28px] !text-[#0B3D27]">
                Forgot password?
              </h1>

              <p className="mt-2 text-left text-[12px] leading-5 text-[#7d8a82]">
                We’ll help you reset it. Enter your registered mobile number below.
              </p>

            </div>

            {/* MOBILE LABEL */}
            <label
              htmlFor="mobile"
              className="mb-[7px] block text-left text-[12px] font-semibold tracking-[0.3px] text-[#1c2b22]"
            >
              REGISTERED MOBILE NUMBER
            </label>

            {/* MOBILE INPUT */}
            <div className="relative mb-[14px]">

              <input
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="+91 Enter 10-digit number"
                value={mobile}
                onChange={(e) => {
                  setMobile(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                required
                className="h-[42px] w-full rounded-xl border border-[#e1eadf] bg-white pl-[14px] pr-9 text-sm text-[#1c2b22] outline-none placeholder:text-[#7d8a82] focus:border-[#2f6e51] focus:ring-1 focus:ring-[#2f6e51]"
              />

              <span className="absolute right-[14px] top-1/2 -translate-y-1/2">
                <PhoneIcon />
              </span>

            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <p className="mb-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="h-[42px] w-full cursor-pointer rounded-[10px] bg-[#357A5E] text-sm font-semibold text-white transition-colors hover:bg-[#265a42] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Sending OTP..." : "Send reset OTP"}
            </button>

            <p className="mt-4 text-xs text-[#7d8a82]">
              We’ll send a one-time code to verify your number.
            </p>

            {/* LOGIN LINK */}
            <a
              href="/Login2"
              className="mt-6 inline-block text-xs font-bold text-[#1f5136] no-underline hover:underline"
            >
              Remember your password? Log in
            </a>

          </form>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="flex min-h-[45px] shrink-0 flex-col items-center justify-center gap-2 border-t border-[#E5E7EB] bg-white px-4 py-3 text-[10px] font-medium text-[#9CA3AF] sm:flex-row sm:justify-between sm:px-6 lg:px-10">

        <p>Aarogita - Freshness, delivered daily.</p>

        <div className="flex items-center gap-3">
          <a href="/help" className="hover:text-gray-600">
            Help &amp; support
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
