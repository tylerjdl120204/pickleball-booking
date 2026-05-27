import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';

const styles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    padding: '12px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid rgba(163, 230, 53, 0.1)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
    color: 'var(--text-primary)',
  },
  logoIcon: {
    fontSize: '28px',
    filter: 'drop-shadow(0 0 8px rgba(163, 230, 53, 0.5))',
  },
  logoText: {
    fontSize: '22px',
    fontWeight: 800,
    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '-0.5px',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  link: {
    textDecoration: 'none',
    color: 'var(--text-secondary)',
    padding: '8px 18px',
    borderRadius: 'var(--radius-md)',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'var(--transition-normal)',
    position: 'relative',
  },
  activeLink: {
    color: 'var(--accent-primary)',
    background: 'rgba(163, 230, 53, 0.1)',
  },
  badge: {
    position: 'absolute',
    top: '2px',
    right: '2px',
    background: 'var(--accent-primary)',
    color: 'var(--bg-primary)',
    fontSize: '10px',
    fontWeight: 700,
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 8px rgba(163, 230, 53, 0.5)',
  },
  hamburger: {
    display: 'none',
    flexDirection: 'column',
    gap: '5px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    zIndex: 110,
  },
  hamburgerLine: {
    width: '24px',
    height: '2px',
    background: 'var(--text-primary)',
    borderRadius: '2px',
    transition: 'var(--transition-normal)',
  },
  mobileMenu: {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '260px',
    height: '100vh',
    padding: '80px 24px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    zIndex: 105,
    transform: 'translateX(100%)',
    transition: 'transform 0.3s ease',
  },
  mobileMenuOpen: {
    transform: 'translateX(0)',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    zIndex: 102,
  },
  userPill: {
    color: 'var(--accent-primary)',
    fontSize: '14px',
    fontWeight: 700,
    padding: '8px 12px',
  },
};

const mobileBreakpoint = 640;

export default function Navbar() {
  const { bookings } = useBookings();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < mobileBreakpoint : false
  );

  const upcomingCount = bookings.filter((b) => b.status === 'upcoming').length;

  useEffect(() => {
    const handleResize = () => {
      const nextIsMobile = window.innerWidth < mobileBreakpoint;
      setIsMobile(nextIsMobile);
      if (!nextIsMobile) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navLinks = (
    <>
      <NavLink
        to="/"
        end
        style={({ isActive }) => ({
          ...styles.link,
          ...(isActive ? styles.activeLink : {}),
        })}
        onClick={() => setMenuOpen(false)}
      >
        Home
      </NavLink>
      <NavLink
        to="/bookings"
        style={({ isActive }) => ({
          ...styles.link,
          ...(isActive ? styles.activeLink : {}),
          position: 'relative',
        })}
        onClick={() => setMenuOpen(false)}
      >
        My Bookings
        {upcomingCount > 0 && <span style={styles.badge}>{upcomingCount}</span>}
      </NavLink>
      <NavLink
        to="/social"
        style={({ isActive }) => ({
          ...styles.link,
          ...(isActive ? styles.activeLink : {}),
        })}
        onClick={() => setMenuOpen(false)}
      >
        Social
      </NavLink>
      {user ? (
        <>
          <span style={styles.userPill}>{user.name.split(' ')[0]}</span>
          <button
            className="btn btn-secondary btn-sm"
            type="button"
            onClick={() => {
              logout();
              setMenuOpen(false);
            }}
          >
            Logout
          </button>
        </>
      ) : (
        <>
          <NavLink
            to="/login"
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.activeLink : {}),
            })}
            onClick={() => setMenuOpen(false)}
          >
            Login
          </NavLink>
          <NavLink
            to="/register"
            className="btn btn-primary btn-sm"
            style={({ isActive }) => ({
              marginLeft: isMobile ? 0 : '6px',
              boxShadow: isActive ? 'var(--shadow-glow)' : 'none',
            })}
            onClick={() => setMenuOpen(false)}
          >
            Register
          </NavLink>
        </>
      )}
    </>
  );

  return (
    <nav className="glass" style={styles.nav}>
      <NavLink to="/" style={styles.logo}>
        <span style={styles.logoIcon}>🏓</span>
        <span style={styles.logoText}>PicklePlay</span>
      </NavLink>

      {!isMobile && <div style={styles.links}>{navLinks}</div>}

      {isMobile && (
        <>
          <button
            style={{
              ...styles.hamburger,
              display: 'flex',
            }}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <span
              style={{
                ...styles.hamburgerLine,
                transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none',
              }}
            />
            <span
              style={{
                ...styles.hamburgerLine,
                opacity: menuOpen ? 0 : 1,
              }}
            />
            <span
              style={{
                ...styles.hamburgerLine,
                transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none',
              }}
            />
          </button>

          {menuOpen && <div style={styles.overlay} onClick={() => setMenuOpen(false)} />}

          <div
            className="glass"
            style={{
              ...styles.mobileMenu,
              ...(menuOpen ? styles.mobileMenuOpen : {}),
            }}
          >
            {navLinks}
          </div>
        </>
      )}
    </nav>
  );
}
