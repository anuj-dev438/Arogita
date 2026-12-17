
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Leaf,
  CalendarDays,
  Eye,
  EyeOff,
} from "lucide-react";

import { authAPI } from "../../services/api";
import { addToCart } from "../../services/cart";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
const [showPassword,setShowPassword]=useState(false);
  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await authAPI.login({
        identifier: identifier.trim(),
        password,
      });

      if (!response.success) {
        setError(response.message || "Login failed. Please try again.");
        return;
      }

      // Check whether login started from Add to Cart
      if (location.state?.from === "cart") {
        const variantId = location.state?.variantId;

        if (!variantId) {
          setError("Product variant not found. Please add the product again.");
          return;
        }

        // Add selected product to backend cart
        await addToCart(variantId, 1);

        // Open basket after successful addition
        navigate("/basket", { replace: true });
      } else {
        // Normal login
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFEF8] font-sans text-[#244B37]">

      {/* HEADER */}
      <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-[#E5E7EB] bg-white px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2">
          <img
            src="/Images/logo2.png"
            alt="Aarogita"
            className="h-9 w-9 object-contain"
          />
          <span className="text-sm font-bold text-[#0B3D27]">
            आरोगिता
          </span>
        </div>

        <span className="text-sm font-bold text-[#0B3D27]">
          Aarogita
        </span>
      </header>

      {/* MAIN */}
      <main className="flex flex-1 items-center justify-center px-5 py-3 sm:px-8">
        <div className="grid w-full max-w-[1050px] grid-cols-1 items-center gap-5 lg:grid-cols-2 lg:gap-12">

          {/* LEFT PANEL */}
          <section className="hidden min-h-[370px] flex-col justify-between rounded-2xl bg-[#E6F0EA] px-8 py-6 lg:flex">
            <div className="flex flex-col items-center">
              <img
                src="/Images/logo2.png"
                alt="Aarogita"
                className="mb-2 h-[105px] w-[130px] object-contain"
              />

              <h2 className="text-center text-[20px] font-bold leading-7 !text-[#0B3D27]">
                Freshness, delivered daily.
              </h2>

              <p className="mt-2 max-w-[290px] text-center text-[12px] leading-5 text-[#526B5B]">
                Your dairy routine, subscriptions and deliveries,
                together in one place.
              </p>
            </div>

            <div className="space-y-4 border-t border-[#CADDCF] pt-5">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#245A43]">
                  <Leaf size={17} />
                </div>

                <div>
                  <h3 className="text-[14px] font-bold text-[#17452F] text-left">
                    Fresh dairy
                  </h3>
                  <p className="text-[11px] text-[#526B5B]">
                    Milk and your kitchen favourites
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#245A43]">
                  <CalendarDays size={17} />
                </div>

                <div>
                  <h3 className="text-[14px] font-bold text-[#17452F] text-left">
                    Your daily routine
                  </h3>
                  <p className="text-[11px] text-[#526B5B]">
                    Plans, pause dates and daily updates
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* LOGIN FORM */}
          <section className="mx-auto w-full max-w-[340px]">
            <div className="mb-5 text-left">
              <h1 className="!text-[20px] !font-bold !leading-7 !text-[#17452F]">
                Log in to Aarogita
              </h1>

              <p className="mt-1 text-left text-[12px] leading-[14px] text-[#526B5B]">
                Freshness, delivered daily.
              </p>
            </div>

            <form
              className="space-y-4"
              autoComplete="off"
              onSubmit={handleLogin}
            >
              {/* EMAIL / MOBILE */}
              <div>
                <label className="mb-1.5 block text-left text-[12px] font-bold tracking-wide text-[#244B37]">
                  EMAIL ADDRESS / MOBILE NUMBER
                </label>

                <div className="flex h-[43px] items-center rounded-lg border border-[#D8E1D9] bg-white px-3 focus-within:border-[#32745B]">
                  <input
                    type="text"
                    name="identifier"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="username"
                    required
                    placeholder="Enter email or mobile number"
                    className="h-full w-full bg-transparent text-[12px] text-[#263B2E] outline-none placeholder:text-[#87948A]"
                  />

                  <Mail size={16} className="shrink-0 text-[#526B5B]" />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-1.5 block text-left text-[12px] font-bold tracking-wide text-[#244B37]">
                  PASSWORD
                </label>

                <div className="flex h-[43px] items-center rounded-lg border border-[#D8E1D9] bg-white px-3 focus-within:border-[#32745B]">
                  <input
                    type={showPassword? "text":"password"}
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
                    className="h-full w-full bg-transparent text-[12px] text-[#263B2E] outline-none placeholder:text-[#87948A]"
                  />
<button type="button"
onClick={()=>setShowPassword((prev)=>!prev)}


   className="ml-2 flex shrink-0 items-center justify-center text-[#526B5B] hover:text-[#245A43]"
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

              {/* FORGOT PASSWORD */}
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-[11px] font-semibold text-[#246044] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-600">
                  {error}
                </p>
              )}

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="h-[43px] w-full rounded-lg bg-[#245A43] text-[13px] font-bold text-white transition hover:bg-[#17452F] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Continue"}
              </button>
            </form>

            {/* SIGNUP */}
            <p className="mt-5 text-center text-[11px] text-[#526B5B]">
              New to Aarogita?{" "}
              <Link
                to="/Signup"
                className="font-bold text-[#246044] hover:underline"
              >
                Create an account
              </Link>
            </p>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="shrink-0 border-t border-[#EAEDE7] bg-white px-5 py-2.5 sm:px-8">
        <div className="mx-auto flex max-w-[1050px] flex-col items-center justify-between gap-1 text-[10px] text-[#65776B] sm:flex-row">
          <p>
            © {new Date().getFullYear()} Aarogita. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <a href="/help" className="hover:text-[#245A43]">
              Help & Support
            </a>

            <a href="/privacy" className="hover:text-[#245A43]">
              Your Privacy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LoginPage;
