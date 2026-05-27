import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBookings } from '../context/BookingContext';
import BookingCard from '../components/BookingCard';

export default function MyBookings() {
  const { bookings, cancelBooking } = useBookings();
  const [filterTab, setFilterTab] = useState('all');

  const upcomingBookings = bookings.filter((b) => b.status === 'upcoming');
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  const getFilteredBookings = () => {
    switch (filterTab) {
      case 'upcoming': return upcomingBookings;
      case 'completed': return completedBookings;
      case 'cancelled': return cancelledBookings;
      default: return bookings;
    }
  };

  const filtered = getFilteredBookings();

  // Sort bookings: upcoming first (nearest date/time), then completed (most recent date/time), then cancelled
  const sorted = [...filtered].sort((a, b) => {
    if (a.status === 'upcoming' && b.status === 'upcoming') {
      const dateDiff = new Date(a.date) - new Date(b.date);
      if (dateDiff !== 0) return dateDiff;
      return a.timeSlot - b.timeSlot;
    }
    // Completed sort (newest first)
    if (a.status === 'completed' && b.status === 'completed') {
      const dateDiff = new Date(b.date) - new Date(a.date);
      if (dateDiff !== 0) return dateDiff;
      return b.timeSlot - a.timeSlot;
    }
    // Cancelled sort
    if (a.status === 'cancelled' && b.status === 'cancelled') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }
    
    // Priorities
    const priority = { upcoming: 1, completed: 2, cancelled: 3 };
    return priority[a.status] - priority[b.status];
  });

  const tabContainerStyle = {
    display: 'flex',
    gap: '10px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    paddingBottom: '16px',
    marginBottom: '30px',
    overflowX: 'auto',
    scrollbarWidth: 'none',
  };

  const tabStyle = {
    padding: '10px 20px',
    borderRadius: 'var(--radius-md)',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all var(--transition-fast)',
    border: '1px solid transparent',
    background: 'none',
    color: 'var(--text-secondary)',
    whiteSpace: 'nowrap',
  };

  const activeTabStyle = {
    background: 'rgba(163, 230, 53, 0.1)',
    color: 'var(--accent-primary)',
    borderColor: 'rgba(163, 230, 53, 0.2)',
  };

  const badgeStyle = {
    fontSize: '11px',
    background: 'rgba(255, 255, 255, 0.05)',
    color: 'var(--text-muted)',
    padding: '2px 8px',
    borderRadius: '10px',
    marginLeft: '6px',
    fontWeight: 700,
    transition: 'all var(--transition-fast)',
  };

  const activeBadgeStyle = {
    background: 'var(--accent-primary)',
    color: '#08080c',
  };

  const metricsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '16px',
    marginBottom: '40px',
  };

  const metricCardStyle = {
    padding: '20px',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
  };

  return (
    <div className="container page-enter" style={{ paddingBottom: '80px', paddingTop: '40px' }}>
      <h1 className="section-title" style={{ marginBottom: '6px' }}>My Reservations</h1>
      <p className="section-subtitle" style={{ marginBottom: '32px' }}>
        Track, manage, and verify your court bookings in one place.
      </p>

      {/* Metrics Row */}
      <div style={metricsGridStyle}>
        <div className="glass" style={metricCardStyle}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Bookings</span>
          <span style={{ display: 'block', fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>{bookings.length}</span>
        </div>
        <div className="glass" style={metricCardStyle}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Upcoming</span>
          <span style={{ display: 'block', fontSize: '28px', fontWeight: 800, color: 'var(--accent-primary)', marginTop: '4px' }}>{upcomingBookings.length}</span>
        </div>
        <div className="glass" style={metricCardStyle}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Completed</span>
          <span style={{ display: 'block', fontSize: '28px', fontWeight: 800, color: 'var(--accent-secondary)', marginTop: '4px' }}>{completedBookings.length}</span>
        </div>
        <div className="glass" style={metricCardStyle}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Cancelled</span>
          <span style={{ display: 'block', fontSize: '28px', fontWeight: 800, color: 'var(--error)', marginTop: '4px' }}>{cancelledBookings.length}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={tabContainerStyle} className="date-picker-scroll">
        <button
          style={{ ...tabStyle, ...(filterTab === 'all' ? activeTabStyle : {}) }}
          onClick={() => setFilterTab('all')}
        >
          All
          <span style={{ ...badgeStyle, ...(filterTab === 'all' ? activeBadgeStyle : {}) }}>{bookings.length}</span>
        </button>
        <button
          style={{ ...tabStyle, ...(filterTab === 'upcoming' ? activeTabStyle : {}) }}
          onClick={() => setFilterTab('upcoming')}
        >
          Upcoming
          <span style={{ ...badgeStyle, ...(filterTab === 'upcoming' ? activeBadgeStyle : {}) }}>{upcomingBookings.length}</span>
        </button>
        <button
          style={{ ...tabStyle, ...(filterTab === 'completed' ? activeTabStyle : {}) }}
          onClick={() => setFilterTab('completed')}
        >
          Completed
          <span style={{ ...badgeStyle, ...(filterTab === 'completed' ? activeBadgeStyle : {}) }}>{completedBookings.length}</span>
        </button>
        <button
          style={{ ...tabStyle, ...(filterTab === 'cancelled' ? activeTabStyle : {}) }}
          onClick={() => setFilterTab('cancelled')}
        >
          Cancelled
          <span style={{ ...badgeStyle, ...(filterTab === 'cancelled' ? activeBadgeStyle : {}) }}>{cancelledBookings.length}</span>
        </button>
      </div>

      {/* Bookings List */}
      {sorted.length > 0 ? (
        <div className="grid-responsive">
          {sorted.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={cancelBooking}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state glass">
          <span className="empty-state-icon">🎾</span>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
            {filterTab === 'all'
              ? 'No bookings found'
              : `No ${filterTab} bookings found`}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', maxWidth: '320px', marginBottom: '24px' }}>
            {filterTab === 'all'
              ? 'You have not booked any courts yet. Start exploring now!'
              : `There are currently no bookings with status ${filterTab}.`}
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Available Courts
          </Link>
        </div>
      )}
    </div>
  );
}
