import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
} from 'react';

const BookingContext = createContext(null);

const STORAGE_KEY = 'pickleball-bookings';

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    /* corrupted data – start fresh */
  }
  return [];
}

function saveBookings(bookings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    /* storage full – silently fail */
  }
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function markCompleted(bookings) {
  const now = new Date();
  return bookings.map((b) => {
    if (b.status !== 'upcoming') return b;

    const slotEnd = new Date(`${b.date}T00:00:00`);
    slotEnd.setHours(b.timeSlot + 1);

    if (slotEnd <= now) {
      return { ...b, status: 'completed' };
    }
    return b;
  });
}

function bookingReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOKING': {
      const newBooking = {
        id: generateId(),
        courtId: action.payload.courtId,
        courtName: action.payload.courtName,
        date: action.payload.date,
        timeSlot: action.payload.timeSlot,
        players: action.payload.players,
        createdAt: new Date().toISOString(),
        status: 'upcoming',
      };
      return [...state, newBooking];
    }

    case 'CANCEL_BOOKING': {
      return state.map((b) =>
        b.id === action.payload ? { ...b, status: 'cancelled' } : b,
      );
    }

    case 'UPDATE_STATUSES': {
      return markCompleted(state);
    }

    default:
      return state;
  }
}

export function BookingProvider({ children }) {
  const [bookings, dispatch] = useReducer(bookingReducer, null, loadBookings);

  // Persist to localStorage on every change
  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  // Auto-complete past bookings on mount
  useEffect(() => {
    dispatch({ type: 'UPDATE_STATUSES' });
  }, []);

  const addBooking = useCallback(
    ({ courtId, courtName, date, timeSlot, players }) => {
      dispatch({
        type: 'ADD_BOOKING',
        payload: { courtId, courtName, date, timeSlot, players },
      });
    },
    [],
  );

  const cancelBooking = useCallback((bookingId) => {
    dispatch({ type: 'CANCEL_BOOKING', payload: bookingId });
  }, []);

  const getBookingsForCourt = useCallback(
    (courtId, date) => {
      return bookings
        .filter(
          (b) =>
            b.courtId === courtId &&
            b.date === date &&
            b.status !== 'cancelled',
        )
        .map((b) => b.timeSlot);
    },
    [bookings],
  );

  const value = { bookings, addBooking, cancelBooking, getBookingsForCourt };

  return (
    <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
  );
}

export function useBookings() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return ctx;
}

export default BookingProvider;
