import React from 'react';

export default function TimeSlotGrid({ court, selectedDate, bookedSlots, selectedSlot, onSlotSelect }) {
  const { start, end } = court.availableHours;
  
  // Format hour to 24hr format (e.g. 14 -> 14:00)
  const formatTime = (hour) => {
    const h = hour % 24;
    return `${h.toString().padStart(2, '0')}:00`;
  };

  // Generate slots
  const slots = [];
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentHour = now.getHours();

  for (let hour = start; hour < end; hour++) {
    const isBooked = bookedSlots.includes(hour);
    const isPast = selectedDate === todayStr && hour <= currentHour;
    const isSelected = selectedSlot === hour;

    slots.push({
      hour,
      timeLabel: formatTime(hour),
      isBooked,
      isPast,
      isSelected,
    });
  }

  const slotStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    userSelect: 'none',
    transition: 'all var(--transition-normal)',
    minHeight: '80px',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '16px',
    marginTop: '20px',
  };

  return (
    <div style={{ margin: '30px 0' }}>
      <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
        Select Time Slot
      </h3>
      <div style={gridStyle}>
        {slots.map((slot) => {
          let customStyle = { ...slotStyle };
          let statusLabel = 'Available';
          let clickHandler = () => onSlotSelect(slot.hour);

          if (slot.isBooked) {
            customStyle = {
              ...customStyle,
              background: 'rgba(244, 63, 94, 0.08)',
              borderColor: 'rgba(244, 63, 94, 0.2)',
              color: 'var(--text-muted)',
              cursor: 'not-allowed',
              textDecoration: 'line-through',
            };
            statusLabel = 'Booked';
            clickHandler = null;
          } else if (slot.isPast) {
            customStyle = {
              ...customStyle,
              background: 'rgba(255, 255, 255, 0.02)',
              borderColor: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'not-allowed',
              opacity: 0.4,
            };
            statusLabel = 'Past';
            clickHandler = null;
          } else if (slot.isSelected) {
            customStyle = {
              ...customStyle,
              background: 'var(--accent-primary)',
              borderColor: 'var(--accent-primary)',
              color: '#08080c',
              boxShadow: 'var(--shadow-glow)',
              transform: 'scale(1.03)',
            };
            statusLabel = 'Selected';
          } else {
            // Available slot
            customStyle = {
              ...customStyle,
              background: 'rgba(255, 255, 255, 0.03)',
              borderColor: 'rgba(255, 255, 255, 0.05)',
            };
            // Hover styling handled by CSS classes (using glass class and adding hover class)
          }

          return (
            <div
              key={slot.hour}
              className={`time-slot-card ${!slot.isBooked && !slot.isPast ? 'glass card-hover' : ''}`}
              style={customStyle}
              onClick={clickHandler}
            >
              <span style={{ fontSize: '16px', fontWeight: 700 }}>{slot.timeLabel}</span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  marginTop: '4px',
                  opacity: slot.isSelected ? 0.9 : 0.6,
                  letterSpacing: '0.5px',
                }}
              >
                {statusLabel === 'Available' ? `$${court.pricePerHour}/hr` : statusLabel}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
