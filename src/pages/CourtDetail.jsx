import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import courts from '../data/courts';
import { useBookings } from '../context/BookingContext';
import DatePicker from '../components/DatePicker';
import TimeSlotGrid from '../components/TimeSlotGrid';
import BookingModal from '../components/BookingModal';

export default function CourtDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addBooking, getBookingsForCourt } = useBookings();
  
  // Find court
  const court = courts.find((c) => c.id === parseInt(id));
  
  // States
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Reset selected slot when date changes
  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedDate]);

  if (!court) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '24px', color: 'var(--error)', marginBottom: '16px' }}>Court Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>The court you are looking for does not exist or has been removed.</p>
        <Link to="/" className="btn btn-primary">Back to Home</Link>
      </div>
    );
  }

  // Get current booked slots
  const bookedSlots = getBookingsForCourt(court.id, selectedDate);

  const handleSlotSelect = (hour) => {
    setSelectedSlot(hour);
  };

  const handleBookingConfirm = (playersCount) => {
    // Add booking to global state (which handles localStorage)
    addBooking({
      courtId: court.id,
      courtName: court.name,
      date: selectedDate,
      timeSlot: selectedSlot,
      players: playersCount,
    });

    // Close modal
    setIsModalOpen(false);
    
    // Show success toast
    setShowToast(true);
    
    // Reset selection
    setSelectedSlot(null);

    // Auto close toast and navigate to dashboard after 3 seconds
    setTimeout(() => {
      setShowToast(false);
      navigate('/bookings');
    }, 2500);
  };

  // Gradient background based on court ID (matches CourtCard gradients)
  const getBannerGradient = (courtId) => {
    switch (courtId) {
      case 1: return 'linear-gradient(135deg, #a3e635, #22d3ee)';
      case 2: return 'linear-gradient(135deg, #f97316, #ef4444)';
      case 3: return 'linear-gradient(135deg, #8b5cf6, #ec4899)';
      case 4: return 'linear-gradient(135deg, #06b6d4, #3b82f6)';
      case 5: return 'linear-gradient(135deg, #f59e0b, #84cc16)';
      case 6: return 'linear-gradient(135deg, #14b8a6, #a3e635)';
      default: return 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))';
    }
  };

  // Render format hour to 24hr format
  const formatTime = (hour) => {
    const h = hour % 24;
    return `${h.toString().padStart(2, '0')}:00`;
  };

  const bannerStyle = {
    height: '240px',
    background: getBannerGradient(court.id),
    borderRadius: 'var(--radius-lg)',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'flex-end',
    padding: '30px',
    marginBottom: '30px',
    marginTop: '20px',
    boxShadow: 'var(--shadow-md)',
  };

  const bannerOverlayStyle = {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to top, rgba(8, 8, 12, 0.9) 0%, rgba(8, 8, 12, 0.4) 60%, transparent 100%)',
    zIndex: 1,
  };

  const backLinkStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    color: 'var(--text-secondary)',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'color var(--transition-fast)',
    marginTop: '20px',
  };

  return (
    <div className="container page-enter" style={{ paddingBottom: '60px' }}>
      {/* Toast Notification */}
      {showToast && (
        <div className="toast toast-success">
          <span>🎾</span>
          <span>Reservation Confirmed! Redirecting...</span>
        </div>
      )}

      {/* Back Button */}
      <Link to="/" style={backLinkStyle} className="card-hover">
        ← Back to all courts
      </Link>

      {/* Hero Banner */}
      <div style={bannerStyle}>
        <div style={bannerOverlayStyle} />
        
        {/* Simple SVG Court lines visual overlaid for styling */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.1, zIndex: 1, pointerEvents: 'none' }}>
          <svg width="100%" height="100%">
            <rect x="5%" y="10%" width="90%" height="80%" fill="none" stroke="white" strokeWidth="2" />
            <line x1="50%" y1="10%" x2="50%" y2="90%" stroke="white" strokeWidth="2" />
            <line x1="5%" y1="50%" x2="95%" y2="50%" stroke="white" strokeWidth="2" />
            <rect x="25%" y="10%" width="50%" height="80%" fill="none" stroke="white" strokeWidth="1" strokeDasharray="5,5" />
          </svg>
        </div>

        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span className="badge badge-success" style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.2)', color: 'white' }}>
                {court.type}
              </span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                ⭐ {court.rating}
              </span>
            </div>
            <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: 800, color: 'var(--text-primary)', textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
              {court.name}
            </h1>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Price per hour</span>
            <span style={{ fontSize: '32px', fontWeight: 900, color: 'var(--accent-primary)', textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}>
              ${court.pricePerHour}
            </span>
          </div>
        </div>
      </div>

      {/* Description & Specs Layout */}
      <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', marginBottom: '40px' }}>
        {/* Detail text */}
        <div className="glass" style={{ flex: '1.8 1 350px', padding: '30px', borderRadius: 'var(--radius-lg)' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '14px' }}>Court Information</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '24px' }}>
            {court.description}
          </p>

          <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px' }}>Amenities & Features</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {court.amenities.map((amenity) => (
              <span 
                key={amenity} 
                className="glass" 
                style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', fontSize: '13px', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.05)' }}
              >
                🎾 {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* Technical specs sidebar */}
        <div className="glass" style={{ flex: '1 1 250px', padding: '30px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '20px', justifyContent: 'center' }}>
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Surface Material</span>
            <span style={{ display: 'block', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>{court.surface}</span>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Max Players</span>
            <span style={{ display: 'block', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>Up to {court.maxPlayers} Players</span>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Availability Hours</span>
            <span style={{ display: 'block', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
              {formatTime(court.availableHours.start)} - {formatTime(court.availableHours.end)} Daily
            </span>
          </div>
        </div>
      </div>

      {/* Booking Selection Block */}
      <div className="glass" style={{ padding: '30px', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(163, 230, 53, 0.1)' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>📅</span> Book This Court
        </h2>
        
        {/* Date Selector */}
        <DatePicker selectedDate={selectedDate} onDateSelect={setSelectedDate} />

        {/* Time Selector */}
        <TimeSlotGrid 
          court={court} 
          selectedDate={selectedDate} 
          bookedSlots={bookedSlots} 
          selectedSlot={selectedSlot}
          onSlotSelect={handleSlotSelect}
        />

        {/* Dynamic CTA Footer on slot select */}
        {selectedSlot !== null && (
          <div className="glass-strong page-enter" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--accent-primary)', marginTop: '30px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Selected Reservation:</span>
              <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {formatTime(selectedSlot)}
              </div>
            </div>
            <button 
              className="btn btn-primary" 
              style={{ fontSize: '16px', padding: '14px 32px' }}
              onClick={() => setIsModalOpen(true)}
            >
              Continue to Book
            </button>
          </div>
        )}
      </div>

      {/* Booking confirmation modal */}
      <BookingModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleBookingConfirm}
        court={court}
        date={selectedDate}
        timeSlot={selectedSlot}
      />
    </div>
  );
}
