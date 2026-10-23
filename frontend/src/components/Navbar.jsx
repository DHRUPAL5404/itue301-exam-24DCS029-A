import React from 'react';

export default function Navbar({ activeTab, setActiveTab, cartCount }) {
  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="nav-brand" onClick={() => setActiveTab('menu')}>
          <span className="brand-icon">🍛</span>
          <span className="brand-title">Campus Canteen</span>
        </div>
        <nav className="nav-links">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'menu' ? 'active' : ''}`}
            onClick={() => setActiveTab('menu')}
          >
            Menu
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'order' ? 'active' : ''}`}
            onClick={() => setActiveTab('order')}
          >
            Order {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'specials' ? 'active' : ''}`}
            onClick={() => setActiveTab('specials')}
          >
            Specials
          </button>
        </nav>
      </div>
    </header>
  );
}
