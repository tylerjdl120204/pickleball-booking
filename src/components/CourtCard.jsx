import { Link } from 'react-router-dom';

const gradients = {
  1: 'linear-gradient(135deg, #a3e635, #22d3ee)',
  2: 'linear-gradient(135deg, #f97316, #ef4444)',
  3: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
  4: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
  5: 'linear-gradient(135deg, #f59e0b, #84cc16)',
  6: 'linear-gradient(135deg, #14b8a6, #a3e635)',
};

const styles = {
  card: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'block',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  },
  imageArea: {
    height: '200px',
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  courtLines: {
    position: 'absolute',
    width: '60%',
    height: '70%',
    border: '2px solid rgba(255,255,255,0.35)',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  courtCenter: {
    width: '100%',
    height: '0',
    borderTop: '2px solid rgba(255,255,255,0.35)',
  },
  courtNet: {
    position: 'absolute',
    left: '50%',
    top: '15%',
    bottom: '15%',
    width: '0',
    borderLeft: '2px dashed rgba(255,255,255,0.25)',
  },
  courtKitchen: {
    position: 'absolute',
    width: '60%',
    height: '22%',
    top: '50%',
    left: '20%',
    transform: 'translateY(-50%)',
    borderTop: '1.5px solid rgba(255,255,255,0.2)',
    borderBottom: '1.5px solid rgba(255,255,255,0.2)',
  },
  courtName: {
    position: 'relative',
    zIndex: 2,
    fontSize: '20px',
    fontWeight: 700,
    color: '#fff',
    textShadow: '0 2px 12px rgba(0,0,0,0.4)',
    letterSpacing: '0.5px',
  },
  body: {
    padding: '20px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '12px',
  },
  name: {
    fontSize: '18px',
    fontWeight: 700,
    color: 'var(--text-primary)',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '14px',
    color: 'var(--text-secondary)',
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '14px',
    flexWrap: 'wrap',
  },
  typeBadge: {
    fontSize: '11px',
    fontWeight: 600,
    padding: '3px 10px',
    borderRadius: '999px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  surface: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  amenities: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginBottom: '16px',
  },
  pill: {
    fontSize: '11px',
    padding: '4px 10px',
    borderRadius: '999px',
    background: 'rgba(163, 230, 53, 0.08)',
    color: 'var(--accent-primary)',
    border: '1px solid rgba(163, 230, 53, 0.15)',
    fontWeight: 500,
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: '22px',
    fontWeight: 800,
    color: 'var(--accent-primary)',
  },
  priceUnit: {
    fontSize: '13px',
    fontWeight: 400,
    color: 'var(--text-secondary)',
  },
};

export default function CourtCard({ court }) {
  const gradient = gradients[court.id] || gradients[1];
  const isIndoor = court.type === 'Indoor';

  return (
    <Link
      to={`/court/${court.id}`}
      className="glass card-hover"
      style={styles.card}
    >
      <div style={{ ...styles.imageArea, background: gradient }}>
        <div style={styles.courtLines}>
          <div style={styles.courtCenter} />
        </div>
        <div style={styles.courtNet} />
        <div style={styles.courtKitchen} />
        <span style={styles.courtName}>{court.name}</span>
      </div>

      <div style={styles.body}>
        <div style={styles.header}>
          <span style={styles.name}>{court.name}</span>
          <span style={styles.rating}>
            ⭐ {court.rating}
          </span>
        </div>

        <div style={styles.meta}>
          <span
            className="badge"
            style={{
              ...styles.typeBadge,
              background: isIndoor
                ? 'rgba(34, 211, 238, 0.12)'
                : 'rgba(163, 230, 53, 0.12)',
              color: isIndoor
                ? 'var(--accent-secondary)'
                : 'var(--accent-primary)',
            }}
          >
            {court.type}
          </span>
          <span style={styles.surface}>{court.surface}</span>
        </div>

        {court.amenities && court.amenities.length > 0 && (
          <div style={styles.amenities}>
            {court.amenities.map((amenity) => (
              <span key={amenity} style={styles.pill}>
                {amenity}
              </span>
            ))}
          </div>
        )}

        <div style={styles.footer}>
          <span style={styles.price}>
            ${court.pricePerHour}
            <span style={styles.priceUnit}>/hr</span>
          </span>
          <button className="btn btn-primary" onClick={(e) => e.preventDefault()}>
            Book Now
          </button>
        </div>
      </div>
    </Link>
  );
}
