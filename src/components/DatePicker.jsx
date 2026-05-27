import { useRef, useEffect } from 'react';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getDates(count) {
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function isSameDay(a, b) {
  if (!a || !b) return false;
  const dateA = a instanceof Date ? a : new Date(a + 'T00:00:00');
  const dateB = b instanceof Date ? b : new Date(b + 'T00:00:00');
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

const styles = {
  wrapper: {
    position: 'relative',
  },
  container: {
    display: 'flex',
    gap: '12px',
    overflowX: 'auto',
    padding: '8px 4px 12px',
    scrollBehavior: 'smooth',
    msOverflowStyle: 'none',
    scrollbarWidth: 'none',
  },
  item: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '12px 16px',
    minWidth: '72px',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.25s ease',
    border: '1px solid rgba(255,255,255,0.06)',
    background: 'rgba(26, 26, 46, 0.6)',
    userSelect: 'none',
    flexShrink: 0,
  },
  itemSelected: {
    background: 'rgba(163, 230, 53, 0.15)',
    border: '1px solid var(--accent-primary)',
    boxShadow: '0 0 20px rgba(163, 230, 53, 0.2), inset 0 0 20px rgba(163, 230, 53, 0.05)',
  },
  itemHover: {
    background: 'rgba(255,255,255,0.05)',
  },
  dayLabel: {
    fontSize: '11px',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px',
  },
  dateNum: {
    fontSize: '22px',
    fontWeight: 700,
    lineHeight: 1.2,
  },
  monthLabel: {
    fontSize: '11px',
    fontWeight: 500,
    marginTop: '2px',
  },
  todayTag: {
    fontSize: '9px',
    fontWeight: 700,
    textTransform: 'uppercase',
    background: 'var(--accent-primary)',
    color: 'var(--bg-primary)',
    padding: '1px 6px',
    borderRadius: '999px',
    marginTop: '4px',
    letterSpacing: '0.5px',
  },
};

const hideScrollbarCSS = `
  .datepicker-scroll::-webkit-scrollbar { display: none; }
`;

export default function DatePicker({ selectedDate, onDateSelect }) {
  const scrollRef = useRef(null);
  const dates = getDates(14);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    if (scrollRef.current && selectedDate) {
      const idx = dates.findIndex((d) => isSameDay(d, selectedDate));
      if (idx > 0) {
        const child = scrollRef.current.children[idx];
        if (child) {
          child.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }
    }
  }, [selectedDate]);

  return (
    <div style={styles.wrapper}>
      <style>{hideScrollbarCSS}</style>
      <div
        ref={scrollRef}
        className="datepicker-scroll"
        style={styles.container}
      >
        {dates.map((date) => {
          const isSelected = isSameDay(date, selectedDate);
          const isToday = isSameDay(date, today);

          return (
            <div
              key={date.toISOString()}
              style={{
                ...styles.item,
                ...(isSelected ? styles.itemSelected : {}),
              }}
              onClick={() => onDateSelect(date.toISOString().split('T')[0])}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.background = 'rgba(26, 26, 46, 0.6)';
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                }
              }}
            >
              <span
                style={{
                  ...styles.dayLabel,
                  color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                }}
              >
                {DAYS[date.getDay()]}
              </span>
              <span
                style={{
                  ...styles.dateNum,
                  color: isSelected ? 'var(--accent-primary)' : 'var(--text-primary)',
                }}
              >
                {date.getDate()}
              </span>
              <span
                style={{
                  ...styles.monthLabel,
                  color: isSelected ? 'var(--accent-primary)' : 'var(--text-muted)',
                }}
              >
                {MONTHS[date.getMonth()]}
              </span>
              {isToday && <span style={styles.todayTag}>Today</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
