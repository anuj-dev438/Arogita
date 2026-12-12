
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

  const scrollToProducts = () => {
    document.getElementById("shop")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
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

        {/* Right Banner Image */}
        <div className="hero-right">
          <div
            className="promo-banner"
            onClick={scrollToProducts}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                scrollToProducts();
              }
            }}
            aria-label="Explore dairy products"
          >
            <img
              src="/Images/cowbanner.png"
              alt="Fresh farm dairy products"
              className="cow-banner-image"
            />
          </div>
        </div>

      </div>
    </section>
  );
};

export default HeroSection;
