import React, { useState } from "react";
import {
  ShieldCheck,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <div className="logo-icon">
          <ShieldCheck size={27} />
        </div>

        <div>
          <h2>
            NagrikVoice <span>AI</span>
          </h2>
          <p>Citizen Connect Platform</p>
        </div>
      </div>

      <div className={`nav-links ${menuOpen ? "mobile-open" : ""}`}>
        <a href="#home" onClick={closeMenu}>Home</a>
        <a href="#services" onClick={closeMenu}>
  Civic Services
</a>
        <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
        <a href="#admin" onClick={closeMenu}>Admin Dashboard</a>
        <a href="#track-complaint" onClick={closeMenu}>
  Track Complaint
</a>

        <a
          href="#voice"
          className="mobile-report-link"
          onClick={closeMenu}
        >
          Report an Issue
        </a>
      </div>

      <a href="#voice" className="nav-button">
        Report an Issue <ArrowRight size={17} />
      </a>

      <button
        className="mobile-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>
    </nav>
  );
}

export default Navbar;