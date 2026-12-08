import { INITIAL_CAMPS } from '../data/camps';

const BOOKINGS_KEY = 'kashta_bookings_v1';
const CUSTOM_CAMPS_KEY = 'kashta_custom_camps_v1';

export function loadCustomCamps() {
  try {
    const raw = localStorage.getItem(CUSTOM_CAMPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomCamps(camps) {
  try {
    localStorage.setItem(CUSTOM_CAMPS_KEY, JSON.stringify(camps));
  } catch {
    // ignore storage quota errors
  }
}

export function getAllCamps() {
  const custom = loadCustomCamps();
  return [...custom, ...INITIAL_CAMPS];
}

export function loadBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings) {
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    // ignore storage quota errors
  }
}

export function formatSAR(amount) {
  return `${Number(amount || 0).toLocaleString('en-US')} ر.س`;
}

export function getDatesBetween(startStr, endStr) {
  if (!startStr || !endStr) return [];
  const start = new Date(`${startStr}T00:00:00`);
  const end = new Date(`${endStr}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return [];
  }
  const dates = [];
  const cursor = new Date(start);
  while (cursor < end) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    dates.push(`${y}-${m}-${d}`);
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

export function getCampOccupiedDates(camp, bookings) {
  const set = new Set(camp?.bookedDates || []);
  for (const b of bookings) {
    if (b.campId === camp.id && b.status !== 'ملغي') {
      const range = getDatesBetween(b.checkIn, b.checkOut);
      range.forEach((d) => set.add(d));
    }
  }
  return set;
}
