
import React, { useState, useEffect, useRef } from "react";
import { Leaf, Calendar, ArrowLeft } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { authAPI } from "../../services/api";

export default function VerificationPage() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [resend, setResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");

  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const location = useLocation();

  const phone = location.state?.phone || "";
  const purpose = location.state?.purpose || "PHONE_VERIFICATION";

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer <= 0) {
      setResend(true);
      return;
    }

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value.slice(-1);
    setOtp(updatedOtp);
    setError("");

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const updatedOtp = Array(6).fill("");

    pasted.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);
    setError("");
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleResend = async () => {
    if (!phone) {
      setError("Phone number not found. Please register again.");
      return;
    }

    try {
      setResending(true);
      setError("");

      const response = await authAPI.resendOtp({
        phone,
        purpose,
      });

      if (response.success === false) {
        throw new Error(response.message || "Unable to resend OTP");
      }

      setOtp(["", "", "", "", "", ""]);
      setTimer(60);
      setResend(false);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter valid 6 digit OTP");
      return;
    }

    if (!phone) {
      setError("Phone number not found. Please register again.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await authAPI.verifyOtp({
        phone,
        otp: enteredOtp,
        purpose,
      });

      if (response.success === false) {
        throw new Error(response.message || "OTP verification failed");
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFEF8] flex flex-col font-sans text-[#244B37]">

      <header className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-[#e8eee8]">
        <div className="flex items-center gap-2">
          <div className="bg-[#EAF3E9] p-2 rounded-xl">
            <Leaf size={24} className="text-[#245638]" />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Aarogita
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#54705E]">
          <Calendar size={17} />
          <span>Freshness, delivered daily.</span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E7EDE5] shadow-sm p-7 sm:p-10">

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-[#63806C] hover:text-[#245638] mb-8"
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-[#EAF3E9] flex items-center justify-center mx-auto mb-5">
              <Leaf size={30} className="text-[#245638]" />
            </div>

            <h1 className="text-2xl font-bold text-[#17452F] mb-2">
              Verify your number
            </h1>

            <p className="text-sm text-[#758579] leading-6">
              We've sent a 6-digit verification code to
            </p>

            <p className="text-sm font-semibold text-[#245638] mt-1">
              {phone || "your registered mobile number"}
            </p>
          </div>

          <form onSubmit={handleVerify}>
            <div className="flex justify-center gap-2 sm:gap-3 mb-7">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) =>
                    handleChange(e.target.value, index)
                  }
                  onKeyDown={(e) =>
                    handleKeyDown(e, index)
                  }
                  onPaste={handlePaste}
                  className="w-11 h-12 sm:w-12 sm:h-14 text-center text-xl font-bold text-[#245638] bg-[#FAFCF9] border border-[#DCE6DB] rounded-xl outline-none focus:border-[#32734B] focus:ring-2 focus:ring-[#32734B]/10 transition-all"
                />
              ))}
            </div>

            {error && (
              <p className="text-center text-sm text-red-600 mb-4">
                {error}
              </p>
            )}

            <div className="text-center mb-7 text-sm">
              <span className="text-[#829087]">
                Didn't receive the code?{" "}
              </span>

              {resend ? (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="font-semibold text-[#245638] hover:underline disabled:opacity-50"
                >
                  {resending ? "Sending..." : "Resend OTP"}
                </button>
              ) : (
                <span className="font-semibold text-[#245638]">
                  Resend in 00:{String(timer).padStart(2, "0")}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={otp.join("").length !== 6 || loading}
              className="w-full py-3.5 rounded-xl bg-[#245638] text-white font-semibold text-sm hover:bg-[#19452B] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Verifying..." : "Verify & Continue"}
            </button>
          </form>

          <p className="text-center text-xs text-[#98A39A] mt-7">
            Secure verification powered by Aarogita
          </p>
        </div>
      </main>
    </div>
  );
}
