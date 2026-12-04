import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import "./Navbar.css";

const navLinks = [
  { name: "Home", href: "#home" },
  { name: "Shop dairy", href: "#shop" },
  { name: "How it works", href: "#how-it-works" },
  { name: "Plans", href: "#plans" },
];

const Navbar = () => {
  const [activeLink, setActiveLink] = useState("Home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  
  const navigate = useNavigate();

  const handleLoginClick = (e) => {
    e.preventDefault(); 
    navigate('/Login1'); // Yeh aapke Login1 route par redirect karega
  };

  // Handle navigation click
  const handleLinkClick = (name) => {
    setActiveLink(name);
    setIsMobileMenuOpen(false);
  };

  // Update navbar shadow and active link while scrolling
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);

      let currentSection = "Home";

      navLinks.forEach((link) => {
        const section = document.querySelector(link.href);

        if (section) {
          const sectionTop = section.getBoundingClientRect().top;

          if (sectionTop <= 160) {
            currentSection = link.name;
          }
        }
      });

      setActiveLink(currentSection);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="navbar-container">

        {/* Logo */}
        <div className="navbar-left">
          <a
            href="#home"
            className="navbar-logo-card"
            onClick={() => handleLinkClick("Home")}
            aria-label="Arogita home"
          >
            <img
              src="/Images/logo2.png"
              alt="Arogita Natural Dairy"
              className="navbar-logo-img"
            />
          </a>
        </div>

        {/* Desktop Navigation */}
        <nav className="navbar-center" aria-label="Main navigation">
          <ul className="nav-links">
            {navLinks.map((link) => (
              <li key={link.name}>
                <a
                  href={link.href}
                  onClick={() => handleLinkClick(link.name)}
                  className={`nav-link-item ${
                    activeLink === link.name ? "active" : ""
                  }`}
                  aria-current={
                    activeLink === link.name ? "location" : undefined
                  }
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Right Actions (Desktop) */}
        <div className="navbar-right">
          <a
            href="/Login1"
            className="login-link"
            onClick={handleLoginClick}
          >
            Log in
          </a>
          
          <a
            href="#plans"
            className="trial-btn"
            onClick={() => handleLinkClick("Plans")}
          >
            Try a 2-day trial
          </a>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            <span className={`hamburger ${isMobileMenuOpen ? "open" : ""}`}>
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <div
        id="mobile-navigation"
        className={`mobile-dropdown ${
          isMobileMenuOpen ? "show" : ""
        }`}
      >
        {navLinks.map((link) => (
          <a
            key={link.name}
            href={link.href}
            onClick={() => handleLinkClick(link.name)}
            className={`mobile-nav-link ${
              activeLink === link.name ? "active" : ""
            }`}
          >
            {link.name}
          </a>
        ))}

        <div className="mobile-actions">
          <a
            href="/Login1"
            className="login-link"
            onClick={handleLoginClick}
          >
            Log in
          </a>

          <a
            href="#plans"
            className="trial-btn mobile-trial-btn"
            onClick={() => handleLinkClick("Plans")}
          >
            Try a 2-day trial
          </a>
        </div>
      </div>
    </header>
  );
};

export default Navbar;