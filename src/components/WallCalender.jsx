import { useEffect, useState } from "react";
import "./WallCalender.css";

const NOTES_STORAGE_KEY = "wallCalendarNotesByDate";     //to store notes in localStorage under this key

// ─────────────────────────────────────────────
//  CALENDAR Logic
// ─────────────────────────────────────────────

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// days in a given month
function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

// 0-6 day of week for the first day of the month
function firstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay();
}

// A flat array of "cells" for a 7-column grid.
// Each cell is either null (empty padding) or a day number.
function buildCalendarGrid(year, month) {
  const totalDays  = daysInMonth(year, month);
  const startDay   = firstDayOfMonth(year, month); // 0-6
  const cells      = [];

  // leading empty cells so day-1 lands on the right column
  for (let i = 0; i < startDay; i++) cells.push(null);

  // actual days
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  // trailing empty cells to fill the last row
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

// Build a Date from year/month/day (month is 0-indexed here)
function makeDate(year, month, day) {
  return new Date(year, month, day);
}

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ─────────────────────────────────────────────
//  MONTH IMAGE MAP
//  Using Unsplash "source" URLs — stable, free
// ─────────────────────────────────────────────
const MONTH_IMAGES = [
  "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=600&q=80", // Jan – snowy landscape
  "https://images.unsplash.com/photo-1549880338-65ddcdfd017b?w=600&q=80", // Feb – mountains
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=600&q=80", // Mar – cherry blossom
  "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=600&q=80", // Apr – spring field
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80", // May – green hills
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80", // Jun – beach
  "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=600&q=80", // Jul – sunflowers
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80", // Aug – lake
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=600&q=80", // Sep – autumn road
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80", // Oct – pumpkins
  "https://images.unsplash.com/photo-1455156218388-5e61b526818b?w=600&q=80", // Nov – forest fog
  "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=600&q=80", // Dec – Christmas
];

// ─────────────────────────────────────────────
//  DAY CELL  — the building block of the grid
// ─────────────────────────────────────────────
function DayCell({ day, year, month, selectedDate, onDayClick }) {
  if (day === null) {
    // empty padding cell
    return <div className="day-cell-empty" />;
  }

  const today    = new Date();
  const thisDate = makeDate(year, month, day);

  // Comparison flags
  const isToday  = (
    today.getFullYear() === year &&
    today.getMonth()    === month &&
    today.getDate()     === day
  );

  const isStart  = selectedDate && selectedDate.getTime() === thisDate.getTime();
  const isEnd = false;
  const isInRange = false;
  const className = [
    "day-cell",
    isToday && "is-today",
    isStart && "is-start",
    isEnd && "is-end",
    isInRange && "is-in-range",
  ].filter(Boolean).join(" ");

  return (
    <div className={className} onClick={() => onDayClick(day)}>
      {day}
    </div>
  );
}

// ─────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────
export default function WallCalendar() {
  // ── State ──
  const today = new Date();

  // Which month/year is the calendar showing right now?
  const [viewYear,  setViewYear]  = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());   // 0-indexed

  // Single selected date for note editing
  const [selectedDate, setSelectedDate] = useState(null);

  // Notes are stored per day: { "YYYY-MM-DD": "note text" }
  const [notesByDate, setNotesByDate] = useState(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesByDate));
  }, [notesByDate]);

  // ── Navigation ──
  function goToPrevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  }

  function goToNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  }

  // ── Day click: select one date for editing its note ──
  function handleDayClick(day) {
    const clicked = makeDate(viewYear, viewMonth, day);
    setSelectedDate(clicked);
  }

  // ── Build grid data ──
  const cells = buildCalendarGrid(viewYear, viewMonth);

  // ── Format selected date for display ──
  function formatDate(d) {
    if (!d) return "";
    return `${MONTHS[d.getMonth()].slice(0,3)} ${d.getDate()}, ${d.getFullYear()}`;
  }

  const selectedKey = selectedDate ? toDateKey(selectedDate) : null;
  const selectedNote = selectedKey ? (notesByDate[selectedKey] || "") : "";
  const selectionText = selectedDate
    ? `Selected: ${formatDate(selectedDate)}`
    : "Click a day to start selecting";

  function handleNoteChange(value) {
    if (!selectedKey) return;
    setNotesByDate(prev => {
      if (!value.trim()) {
        const next = { ...prev };
        delete next[selectedKey];
        return next;
      }
      return { ...prev, [selectedKey]: value };
    });
  }

  return (
    <div className="wall-calendar-page">
      <div className="wall-calendar-card cal-card">

        {/* ── LEFT: Hero Image ── */}
        <div className="cal-image-panel wall-calendar-image-panel">
          <img
            src={MONTH_IMAGES[viewMonth]}
            alt={MONTHS[viewMonth]}
            className="wall-calendar-hero-image"
          />
          <div className="wall-calendar-image-overlay">
            <p className="wall-calendar-month-label">{MONTHS[viewMonth]}</p>
            <p className="wall-calendar-year-label">{viewYear}</p>
          </div>
        </div>

        {/* ── MIDDLE: Calendar Grid ── */}
        <div className="wall-calendar-panel">
          {/* Month navigation */}
          <div className="wall-calendar-nav-row">
            <button
              className="nav-btn wall-calendar-nav-button"
              onClick={goToPrevMonth}
              aria-label="Previous month"
            >
              ‹
            </button>
            <span className="wall-calendar-nav-title">
              {MONTHS[viewMonth].toUpperCase()} {viewYear}
            </span>
            <button
              className="nav-btn wall-calendar-nav-button"
              onClick={goToNextMonth}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          {/* Weekday header */}
          <div className="wall-calendar-week-row">
            {DAYS.map(d => (
              <div key={d} className="wall-calendar-weekday-label">{d}</div>
            ))}
          </div>

          {/* Day cells — straight 7-column grid, null = empty */}
          <div className="wall-calendar-days-grid">
            {cells.map((day, idx) => (
              <DayCell
                key={idx}
                day={day}
                year={viewYear}
                month={viewMonth}
                selectedDate={selectedDate}
                onDayClick={handleDayClick}
              />
            ))}
          </div>
        </div>

        {/* ── RIGHT: Notes ── */}
        <div className="cal-notes-panel wall-calendar-notes-panel">
          <div className="wall-calendar-notes-title">Notes</div>
          <div className="wall-calendar-selection-info">{selectionText}</div>
          <textarea
            className="wall-calendar-textarea"
            placeholder={selectedDate ? "Jot down your notes for this day..." : "Select a day to add a note..."}
            value={selectedNote}
            onChange={e => handleNoteChange(e.target.value)}
            disabled={!selectedDate}
          />
          <button
            className="clear-btn wall-calendar-clear-btn"
            onClick={() => { setSelectedDate(null); setNotesByDate({}); }}
          >
            CLEAR ALL
          </button>
        </div>

      </div>
    </div>
  );
}