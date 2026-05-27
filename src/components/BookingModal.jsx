import React, { useState, useEffect } from 'react';

export default function BookingModal({ isOpen, onClose, onConfirm, court, date, timeSlot }) {
  const [players, setPlayers] = useState(2);
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    // Reset player count when modal opens
    if (isOpen) {
      setPlayers(2);
      setIsConfirming(false);
    }
  }, [isOpen]);

  useEffect(() => {
    // Close modal on Escape key
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatTime = (hour) => {
    const h = hour % 24;
    return `${h.toString().padStart(2, '0')}:00`;
  };

  const formatDate = (dateString) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString(undefined, options);
  };

  const handleConfirmClick = () => {
    setIsConfirming(true);
    // Simulate brief processing animation for premium UX
    setTimeout(() => {
      onConfirm(players);
    }, 900);
  };

  const infoRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
  };

  const valueStyle = {
    fontWeight: 600,
    color: 'var(--text-primary)',
  };

  const labelStyle = {
    color: 'var(--text-secondary)',
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content glass-strong" 
        onClick={(e) => e.stopPropagation()}
        style={{ border: '1px solid rgba(163, 230, 53, 0.2)' }}
      >
        {isConfirming ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 0', textAlign: 'center' }}>
            <span style={{ fontSize: '60px', animation: 'float 3s ease-in-out infinite' }}>🎾</span>
            <h3 style={{ fontSize: '22px', marginTop: '20px', fontWeight: 800 }}>Confirming Reservation...</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Securing your court time slot.</p>
          </div>
        ) : (
          <>
            <button 
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '20px',
                cursor: 'pointer',
                transition: 'color var(--transition-fast)',
              }}
              className="card-hover"
              aria-label="Close modal"
            >
              ✕
            </button>

            <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Confirm Booking
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
              Verify your reservation details below.
            </p>

            <div style={{ marginBottom: '28px' }}>
              <div style={infoRowStyle}>
                <span style={labelStyle}>Court</span>
                <span style={valueStyle}>{court.name}</span>
              </div>
              <div style={infoRowStyle}>
                <span style={labelStyle}>Date</span>
                <span style={valueStyle}>{formatDate(date)}</span>
              </div>
              <div style={infoRowStyle}>
                <span style={labelStyle}>Time Slot</span>
                <span style={valueStyle}>{formatTime(timeSlot)} to {formatTime(timeSlot + 1)}</span>
              </div>
              
              <div style={{ ...infoRowStyle, alignItems: 'center' }}>
                <span style={labelStyle}>Number of Players</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                    onClick={() => setPlayers(p => Math.max(1, p - 1))}
                    disabled={players <= 1}
                  >
                    -
                  </button>
                  <span style={{ ...valueStyle, fontSize: '16px', minWidth: '12px', textAlign: 'center' }}>{players}</span>
                  <button 
                    className="btn btn-secondary" 
                    style={{ padding: '6px 12px', borderRadius: 'var(--radius-sm)', fontSize: '14px' }}
                    onClick={() => setPlayers(p => Math.min(court.maxPlayers, p + 1))}
                    disabled={players >= court.maxPlayers}
                  >
                    +
                  </button>
                </div>
              </div>

              <div style={{ ...infoRowStyle, borderBottom: 'none', marginTop: '8px' }}>
                <span style={{ ...labelStyle, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>Total Cost</span>
                <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--accent-primary)' }}>
                  ${court.pricePerHour}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="btn btn-secondary" 
                style={{ flex: 1 }}
                onClick={onClose}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1.5 }}
                onClick={handleConfirmClick}
              >
                Confirm Booking
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
