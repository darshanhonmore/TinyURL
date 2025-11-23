import React from 'react';
import './Header.css';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <h1 className="header-title">
          <span className="header-icon">🔗</span>
          <span>TinyLink</span>
        </h1>
        <p className="header-subtitle">
          Transform long URLs into short, shareable links instantly
        </p>
        <div className="header-badge">
          ⚡ Fast • 🔒 Secure • 📊 Analytics
        </div>
      </div>
    </header>
  );
}

export default Header;



