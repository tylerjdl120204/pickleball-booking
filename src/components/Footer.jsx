import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const footerStyle = {
    marginTop: 'auto',
    padding: '48px 0 24px',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '40px',
    marginBottom: '40px',
  };

  const columnStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  };

  const logoStyle = {
    fontSize: '22px',
    fontWeight: 800,
    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  };

  const titleStyle = {
    fontSize: '14px',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: 'var(--text-primary)',
  };

  const linkListStyle = {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    fontSize: '14px',
    color: 'var(--text-secondary)',
  };

  const linkStyle = {
    transition: 'color var(--transition-fast)',
  };

  const handleLinkHover = (e, hover) => {
    e.target.style.color = hover ? 'var(--accent-primary)' : 'var(--text-secondary)';
  };

  const socialIconStyle = {
    fontSize: '20px',
    cursor: 'pointer',
    transition: 'transform var(--transition-fast)',
  };

  return (
    <footer className="glass" style={footerStyle}>
      <div className="container">
        <div style={gridStyle}>
          {/* Brand Column */}
          <div style={{ ...columnStyle, gridColumn: 'span 2' }}>
            <Link to="/" style={logoStyle}>
              <span>🏓</span> PicklePlay
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '300px' }}>
              The ultimate reservation system for premium pickleball courts. Find a court, book a slot, and start playing instantly.
            </p>
            <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
              <span style={socialIconStyle} className="card-hover">📘</span>
              <span style={socialIconStyle} className="card-hover">📸</span>
              <span style={socialIconStyle} className="card-hover">🐦</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div style={columnStyle}>
            <h4 style={titleStyle}>Quick Links</h4>
            <ul style={linkListStyle}>
              <li>
                <Link 
                  to="/" 
                  style={linkStyle}
                  onMouseEnter={(e) => handleLinkHover(e, true)}
                  onMouseLeave={(e) => handleLinkHover(e, false)}
                >
                  Home / Explore
                </Link>
              </li>
              <li>
                <Link 
                  to="/bookings" 
                  style={linkStyle}
                  onMouseEnter={(e) => handleLinkHover(e, true)}
                  onMouseLeave={(e) => handleLinkHover(e, false)}
                >
                  My Reservations
                </Link>
              </li>
              <li>
                <a 
                  href="#courts" 
                  style={linkStyle}
                  onMouseEnter={(e) => handleLinkHover(e, true)}
                  onMouseLeave={(e) => handleLinkHover(e, false)}
                >
                  Book a Court
                </a>
              </li>
            </ul>
          </div>

          {/* Support Column */}
          <div style={columnStyle}>
            <h4 style={titleStyle}>Contact & Location</h4>
            <ul style={linkListStyle}>
              <li>📍 77 Pickleball Way, Arena City</li>
              <li>📞 (555) 123-4567</li>
              <li>✉️ support@pickleplay.com</li>
            </ul>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', fontSize: '13px', color: 'var(--text-muted)' }}>
          <span>© 2026 PicklePlay. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '20px' }}>
            <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
            <span style={{ cursor: 'pointer' }}>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
