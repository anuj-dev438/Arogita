
import React, { useState } from "react";
import "./HeroSection.css";

const HeroSection = () => {
  const [pin, setPin] = useState("");
  const [pinStatus, setPinStatus] = useState({
    type: "",
    message: "",
  });

  const goTo = (path) => {
    window.location.href = path;
  };

  const handlePinChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPin(value);

    if (pinStatus.message) {
      setPinStatus({ type: "", message: "" });
    }
  };

  const handleCheck = (e) => {
    e.preventDefault();

    if (!/^[0-9]{6}$/.test(pin)) {
      setPinStatus({
        type: "error",
        message: "Please enter a valid 6-digit PIN code.",
      });
      return;
    }

    setPinStatus({
      type: "success",
      message: `PIN code ${pin} entered. Checking availability...`,
    });
  };

  return (
    <section className="hero-container" id="home">
      <div className="hero-section">

        {/* Left Content */}
        <div className="hero-left">
       <p className="hero-subtitle">
  FRESH DAIRY. YOUR EVERYDAY ROUTINE.
</p>

<h1 className="hero-title">
  Fresh mornings
  <br />
  <span>start here</span>
</h1>

          <p className="hero-desc">
            Discover milk and dairy favourites. Start with a 2-day trial, then
            choose a plan that suits you.
          </p>

          <div className="hero-buttons">
            <button
              type="button"
              className="btn-primary"
              onClick={() => goTo("/plans")}
            >
              Try a 2-day trial
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => goTo("/products")}
            >
              Explore dairy products
            </button>
          </div>

          <p className="hero-note">
            Choose your milk, pack size and delivery routine.
          </p>
        </div>

        {/* Right Banner */}
        <div className="hero-right">
          <div className="promo-banner">
            <svg
              className="promo-svg-art"
              viewBox="0 0 646 220"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Fresh dairy products"
            >
              <defs>
                <linearGradient id="bannerSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#eaf5df" />
                  <stop offset="1" stopColor="#c8e4a3" />
                </linearGradient>

                <linearGradient id="bannerCap" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#2a7a54" />
                  <stop offset="1" stopColor="#1f5a3d" />
                </linearGradient>
              </defs>

              <rect width="646" height="220" fill="url(#bannerSky)" />
              <circle cx="560" cy="45" r="28" fill="#fff4b8" opacity="0.9" />

              <path
                d="M0 160 Q160 110 320 150 T646 130 V220 H0 Z"
                fill="#9cd070"
              />

              <path
                d="M0 185 Q200 150 400 180 T646 165 V220 H0 Z"
                fill="#7bbd51"
              />

              <rect x="340" y="175" width="306" height="45" fill="#b57f4c" />

              <g transform="translate(30,-15)">
                <rect
                  x="452"
                  y="80"
                  width="36"
                  height="14"
                  rx="4"
                  fill="url(#bannerCap)"
                />

                <rect
                  x="456"
                  y="94"
                  width="28"
                  height="25"
                  rx="4"
                  fill="#ffffff"
                  stroke="#d8e2d0"
                  strokeWidth="2"
                />

                <rect
                  x="430"
                  y="116"
                  width="80"
                  height="90"
                  rx="20"
                  fill="#ffffff"
                  stroke="#d8e2d0"
                  strokeWidth="2"
                />

                <rect
                  x="440"
                  y="145"
                  width="60"
                  height="45"
                  rx="6"
                  fill="#1f5a3d"
                />

                <text
                  x="470"
                  y="163"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="600"
                  fill="#f5c542"
                  letterSpacing="1"
                >
                  FARM
                </text>

                <text
                  x="470"
                  y="178"
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  MILK
                </text>

                <path
                  d="M545 150 L595 150 L590 200 Q589 204 584 204 L556 204 Q551 204 550 200 Z"
                  fill="#f4f9fd"
                  stroke="#cddbe6"
                  strokeWidth="2"
                />
              </g>
            </svg>

            <div className="promo-content-box">
              <span className="promo-label">🌿 Fresh &amp; Pure</span>

              <h2>Farm Fresh Dairy Products</h2>

              <p>Pure • Healthy • Delivered to Your Door</p>

              <button
                type="button"
                className="shop-now-btn"
                onClick={() => goTo("/products")}
              >
                Shop Now →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
