import React, { useState } from 'react';

export default function BookingCard({ booking, onCancel }) {
  const [showConfirm, setShowConfirm] = useState(false);

  const formatTime = (hour) => {
    const h = hour % 24;
    return `${h.toString().padStart(2, '0')}:00`;
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString(undefined, options);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'upcoming':
        return <span className="badge badge-success">Upcoming</span>;
      case 'completed':
        return <span className="badge badge-success" style={{ background: 'rgba(34, 211, 238, 0.15)', borderColor: 'rgba(34, 211, 238, 0.3)', color: '#22d3ee' }}>Completed</span>;
      case 'cancelled':
        return <span className="badge badge-error">Cancelled</span>;
      default:
        return null;
    }
  };

  const getBorderColor = (status) => {
    switch (status) {
      case 'upcoming': return 'var(--accent-primary)';
      case 'completed': return 'var(--accent-secondary)';
      case 'cancelled': return 'var(--error)';
      default: return 'transparent';
    }
  };

  const cardStyle = {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '20px',
    borderLeft: `4px solid ${getBorderColor(booking.status)}`,
    position: 'relative',
    overflow: 'hidden',
  };

  const itemStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: 'var(--text-secondary)',
  };

  const emojiStyle = {
    fontSize: '16px',
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
  };

  return (
    <div className="glass page-enter" style={cardStyle}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {booking.courtName}
            </h3>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
              Reserved on {new Date(booking.createdAt).toLocaleDateString()}
            </span>
          </div>
          {getStatusBadge(booking.status)}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={itemStyle}>
            <span style={emojiStyle}>📅</span>
            <span>{formatDate(booking.date)}</span>
          </div>
          <div style={itemStyle}>
            <span style={emojiStyle}>🕐</span>
            <span>{formatTime(booking.timeSlot)} - {formatTime(booking.timeSlot + 1)}</span>
          </div>
          <div style={itemStyle}>
            <span style={emojiStyle}>👥</span>
            <span>{booking.players} Players</span>
          </div>
        </div>
      </div>

      {booking.status === 'upcoming' && (
        <div>
          {showConfirm ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--error)' }}>
                Are you sure you want to cancel?
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ flex: 1 }}
                  onClick={() => setShowConfirm(false)}
                >
                  No, Keep
                </button>
                <button 
                  className="btn btn-danger btn-sm" 
                  style={{ flex: 1 }}
                  onClick={() => {
                    onCancel(booking.id);
                    setShowConfirm(false);
                  }}
                >
                  Yes, Cancel
                </button>
              </div>
            </div>
          ) : (
            <button 
              className="btn btn-secondary btn-sm" 
              style={{ width: '100%', borderColor: 'rgba(244, 63, 94, 0.2)', color: '#f87171' }}
              onClick={() => setShowConfirm(true)}
            >
              Cancel Booking
            </button>
          )}
        </div>
      )}
    </div>
  );
}
