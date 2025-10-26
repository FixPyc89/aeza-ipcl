// src/components/Header.js
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const location = useLocation();

  return (
    <header className="header">
      <div className="header-top">
        <div className="logo">
  <div className="logo-text">
    <h1>IP Check List</h1>
    <span>Flynn Sites</span>
  </div>
</div>
        <nav className="header-nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
            Главная
          </Link>
          <Link to="/agents" className={location.pathname === '/agents' ? 'active' : ''}>
            Агенты
          </Link>
        </nav>
      </div>
      
      <div className="header-bottom">
        <div className="contact-info">
          <span>Contact</span>
          <span>Social</span>
          <span>Address</span>
          <span>Legal Terms</span>
        </div>
      </div>
    </header>
  );
};

export default Header;