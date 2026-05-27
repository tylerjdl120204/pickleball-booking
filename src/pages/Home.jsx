import { useRef } from 'react';
import { Link } from 'react-router-dom';
import courts from '../data/courts';
import CourtCard from '../components/CourtCard';

const features = [
  {
    icon: '⚡',
    title: 'Instant Booking',
    description: 'Reserve your court in seconds with real-time availability',
  },
  {
    icon: '🏆',
    title: 'Premium Courts',
    description: 'Professional-grade surfaces with top-tier amenities',
  },
  {
    icon: '📱',
    title: 'Easy Management',
    description: 'View, modify, or cancel your bookings anytime',
  },
];

export default function Home() {
  const courtsRef = useRef(null);

  const scrollToCourts = () => {
    courtsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="page-enter">
      {/* ── Hero Section ── */}
      <section style={styles.hero}>
        {/* Animated gradient background */}
        <div style={styles.heroGradient} />

        {/* Floating decorative blurred circles */}
        <div style={{ ...styles.floatingCircle, ...styles.circle1 }} />
        <div style={{ ...styles.floatingCircle, ...styles.circle2 }} />
        <div style={{ ...styles.floatingCircle, ...styles.circle3 }} />

        <div style={styles.heroContent}>
          <h1 style={styles.heroHeading}>Book Your Perfect Court</h1>
          <p style={styles.heroSubtitle}>
            Premium pickleball courts available 7 days a week. Book your slot in seconds.
          </p>
          <button className="btn btn-primary" style={styles.ctaButton} onClick={scrollToCourts}>
            Explore Courts ↓
          </button>

          {/* Stats bar */}
          <div style={styles.statsBar} className="glass">
            <span style={styles.statItem}>🏸 6 Courts</span>
            <span style={styles.statDivider}>•</span>
            <span style={styles.statItem}>🕐 16hr Daily Availability</span>
            <span style={styles.statDivider}>•</span>
            <span style={styles.statItem}>⭐ 4.7★ Average Rating</span>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section style={styles.featuresSection} className="container">
        <div style={styles.featuresGrid}>
          {features.map((feature) => (
            <div key={feature.title} className="glass card-hover" style={styles.featureCard}>
              <div style={styles.featureIcon}>{feature.icon}</div>
              <h3 style={styles.featureTitle}>{feature.title}</h3>
              <p style={styles.featureDesc}>{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Courts Grid Section ── */}
      <section id="courts" ref={courtsRef} style={styles.courtsSection} className="container">
        <h2 className="section-title">Available Courts</h2>
        <p className="section-subtitle" style={styles.sectionSubtitle}>
          Choose from our selection of premium pickleball courts
        </p>
        <div className="grid-responsive" style={styles.courtsGrid}>
          {courts.map((court) => (
            <Link
              key={court.id}
              to={`/court/${court.id}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <CourtCard court={court} />
            </Link>
          ))}
        </div>
      </section>

      {/* Inline keyframes via style tag */}
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes floatReverse {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(20px); }
        }
      `}</style>
    </div>
  );
}

const styles = {
  /* ── Hero ── */
  hero: {
    position: 'relative',
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: '2rem',
  },
  heroGradient: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(135deg, rgba(163,230,53,0.15) 0%, rgba(34,211,238,0.12) 40%, rgba(163,230,53,0.08) 70%, rgba(34,211,238,0.15) 100%)',
    backgroundSize: '400% 400%',
    animation: 'gradientShift 8s ease infinite',
    zIndex: 0,
  },
  heroContent: {
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
    maxWidth: '700px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
  },
  heroHeading: {
    fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
    fontWeight: 800,
    lineHeight: 1.1,
    background: 'linear-gradient(135deg, #a3e635 0%, #22d3ee 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    margin: 0,
    letterSpacing: '-1.5px',
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 2vw, 1.25rem)',
    color: 'var(--text, #9ca3af)',
    maxWidth: '520px',
    lineHeight: 1.6,
    margin: 0,
  },
  ctaButton: {
    fontSize: '1.1rem',
    padding: '0.85rem 2.4rem',
    borderRadius: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.5rem',
  },

  /* ── Floating Circles ── */
  floatingCircle: {
    position: 'absolute',
    borderRadius: '50%',
    filter: 'blur(80px)',
    opacity: 0.5,
    zIndex: 1,
    pointerEvents: 'none',
  },
  circle1: {
    width: '300px',
    height: '300px',
    background: 'var(--accent-primary, #a3e635)',
    top: '10%',
    left: '-5%',
    animation: 'float 6s ease-in-out infinite',
  },
  circle2: {
    width: '250px',
    height: '250px',
    background: 'var(--accent-secondary, #22d3ee)',
    bottom: '10%',
    right: '-5%',
    animation: 'floatReverse 7s ease-in-out infinite',
  },
  circle3: {
    width: '180px',
    height: '180px',
    background: 'var(--accent-primary, #a3e635)',
    top: '50%',
    right: '20%',
    animation: 'float 8s ease-in-out infinite',
    opacity: 0.3,
  },

  /* ── Stats Bar ── */
  statsBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '1rem 2rem',
    borderRadius: '16px',
    marginTop: '1rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
    fontSize: '0.95rem',
    fontWeight: 500,
  },
  statItem: {
    whiteSpace: 'nowrap',
  },
  statDivider: {
    color: 'var(--accent-primary, #a3e635)',
    fontSize: '1.2rem',
  },

  /* ── Features ── */
  featuresSection: {
    padding: '5rem 1.5rem',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '1.5rem',
    maxWidth: '1000px',
    margin: '0 auto',
  },
  featureCard: {
    padding: '2rem',
    borderRadius: '16px',
    textAlign: 'center',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    cursor: 'default',
  },
  featureIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.75rem',
  },
  featureTitle: {
    fontSize: '1.2rem',
    fontWeight: 700,
    margin: '0 0 0.5rem',
    color: 'var(--text-h, #f3f4f6)',
  },
  featureDesc: {
    fontSize: '0.95rem',
    color: 'var(--text, #9ca3af)',
    lineHeight: 1.5,
    margin: 0,
  },

  /* ── Courts ── */
  courtsSection: {
    padding: '3rem 1.5rem 5rem',
  },
  sectionSubtitle: {
    marginBottom: '2rem',
  },
  courtsGrid: {
    maxWidth: '1100px',
    margin: '0 auto',
  },
};
