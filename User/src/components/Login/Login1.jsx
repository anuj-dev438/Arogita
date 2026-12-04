
import React from "react";
import { Link } from "react-router-dom";

const App = () => {
  return (
    <div className="flex min-h-screen min-h-[100dvh] w-full flex-col overflow-x-hidden bg-[#fffdf5] px-[5%] text-[#1e2923]">

      {/* Header */}
      <header className="flex h-[68px] shrink-0 items-center justify-between">
        <img
          src="/Images/logo2.png"
          alt="Aarogita Logo"
          className="h-[48px] w-[65px] object-contain"
        />

        <span className="text-sm font-semibold tracking-wide text-[#245a43]">
          Aarogita
        </span>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center py-8">
        <div className="flex w-full flex-col items-center justify-center text-center">

          {/* Center Logo */}
          <img
            src="/Images/logo2.png"
            alt="Aarogita Natural Dairy"
           className="mb-1 h-[125px] w-[160px] object-contain sm:h-[145px] sm:w-[180px]"
          />

          {/* Heading */}
          <div className="relative z-50 mt-0 mb-3 flex w-full items-center justify-center">
           
              <h2 className="text-center text-[20px] font-bold leading-7 !text-[#0B3D27]">
  Freshness, delivered daily.
</h2>
          </div>

          {/* Welcome */}
          <p className="mb-7 text-[13px] font-normal leading-relaxed text-[#858e88] sm:text-sm">
            Welcome to Aarogita
          </p>

          {/* Redirect to Login2 */}
          <Link
            to="/Login2"
            className="mt-2 flex h-[43px] w-[220px] items-center justify-center rounded-lg bg-[#32745b] px-4 text-[13px] font-semibold tracking-wide text-white no-underline transition-all duration-300 hover:bg-[#245a43]"
          >
            Continue to Aarogita
          </Link>

        </div>
      </main>

      {/* Footer */}
      <footer className="flex min-h-[52px] shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#e9e9df] py-3 text-[11px] text-[#858e88] sm:text-xs">

        <p>
          Aarogita · Freshness, delivered daily.
        </p>

        <div className="flex items-center gap-2">
          <Link to="/help" className="transition-colors hover:text-[#32745b]">
            Help & support
          </Link>

          <span>·</span>

          <Link to="/privacy" className="transition-colors hover:text-[#32745b]">
            Your privacy
          </Link>
        </div>

      </footer>

    </div>
  );
};

export default App;
