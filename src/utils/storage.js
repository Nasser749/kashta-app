import { CATEGORY_OPTIONS, INITIAL_CAMPS, REGION_OPTIONS } from '../data/camps';
import {
  getSafeCampImage,
  getSafeGoogleMapsUrl,
  sanitizePlainText,
} from './security';

const RENTER_BOOKINGS_KEY = 'kashta_renter_bookings_v2';
const HOST_CAMPS_KEY = 'kashta_host_camps_v2';
const ROLE_SESSIONS_KEY = 'kashta_role_sessions_v1';

// Legacy v1 keys for one-time sanitized migration
const LEGACY_BOOKINGS_KEY = 'kashta_bookings_v1';
const LEGACY_CAMPS_KEY = 'kashta_custom_camps_v1';

const INITIAL_CAMP_IDS = new Set(INITIAL_CAMPS.map((c) => c.id));
const ALLOWED_PAYMENT_LABELS = new Set([
  'مدى (Mada)',
  'Apple Pay',
  'Visa / Mastercard',
]);

function generateLocalId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Maintains isolated, non-sensitive profile identifiers for Renter vs Host contexts
 * so role data never collides and no passwords/credentials are ever stored.
 */
export function getRoleSessions() {
  try {
    const raw = localStorage.getItem(ROLE_SESSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.renterProfileId === 'string' &&
        typeof parsed.hostProfileId === 'string' &&
        parsed.renterProfileId !== parsed.hostProfileId
      ) {
        return {
          renterProfileId: sanitizePlainText(parsed.renterProfileId, 80),
          hostProfileId: sanitizePlainText(parsed.hostProfileId, 80),
        };
      }
    }
    const fresh = {
      renterProfileId: generateLocalId('renter'),
      hostProfileId: generateLocalId('host'),
    };
    localStorage.setItem(ROLE_SESSIONS_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return {
      renterProfileId: 'renter-local',
      hostProfileId: 'host-local',
    };
  }
}

function sanitizeCampRecord(raw, hostProfileId) {
  if (!raw || typeof raw !== 'object') return null;

  let safeId = sanitizePlainText(String(raw.id || ''), 80);
  if (!safeId.startsWith('custom-camp-') || INITIAL_CAMP_IDS.has(safeId)) {
    safeId = generateLocalId('custom-camp');
  }

  const region = REGION_OPTIONS.includes(raw.region) ? raw.region : REGION_OPTIONS[0];
  const category = CATEGORY_OPTIONS.includes(raw.category) ? raw.category : CATEGORY_OPTIONS[0];
  const pricePerNight = Math.min(50000, Math.max(100, Number(raw.pricePerNight) || 1000));
  const capacity = Math.min(500, Math.max(2, Math.floor(Number(raw.capacity) || 20)));

  const amenities = Array.isArray(raw.amenities)
    ? raw.amenities.map((a) => sanitizePlainText(String(a), 40)).filter(Boolean).slice(0, 12)
    : ['بيت شعر', 'جلسة نار'];

  return {
    id: safeId,
    name: sanitizePlainText(raw.name, 100) || 'مخيم بري',
    region,
    category,
    pricePerNight,
    capacity,
    rating: 5.0,
    reviewsCount: Math.max(1, Math.floor(Number(raw.reviewsCount) || 1)),
    image: getSafeCampImage(raw.image),
    hostName: sanitizePlainText(raw.hostName, 80) || 'مؤجر معتمد',
    coordinates: sanitizePlainText(raw.coordinates, 60) || '25.2410° N, 46.6520° E',
    googleMapsUrl: getSafeGoogleMapsUrl(raw.googleMapsUrl, region),
    distanceFromCity:
      sanitizePlainText(raw.distanceFromCity, 120) || 'وصول ميسر من الطريق الرئيسي',
    roadAccess: sanitizePlainText(raw.roadAccess, 120) || 'طريق ممهد مناسب لجميع السيارات',
    amenities: amenities.length ? amenities : ['بيت شعر', 'جلسة نار'],
    bookedDates: [],
    description:
      sanitizePlainText(raw.description, 800) ||
      'مخيم بري مجهز بالكامل بأحدث وسائل الراحة والضيافة العربية الأصيلة.',
    isCustomHost: true,
    hostProfileId: sanitizePlainText(raw.hostProfileId, 80) || hostProfileId,
  };
}

function sanitizeBookingRecord(raw, renterProfileId) {
  if (!raw || typeof raw !== 'object') return null;

  const nights = Math.min(60, Math.max(1, Math.floor(Number(raw.nights || raw.pricing?.nightsCount) || 1)));
  const subtotal = Math.max(0, Number(raw.pricing?.subtotal) || 0);
  const serviceFee = Math.max(0, Number(raw.pricing?.serviceFee) || 0);
  const vat = Math.max(0, Number(raw.pricing?.vat) || 0);
  const total = Math.max(0, Number(raw.pricing?.total) || subtotal + serviceFee + vat);

  const paymentMethod = ALLOWED_PAYMENT_LABELS.has(raw.paymentMethod)
    ? raw.paymentMethod
    : 'مدى (Mada)';

  const status = raw.status === 'ملغي' ? 'ملغي' : 'مؤكد';

  // Explicitly whitelist ONLY non-sensitive booking fields (never card numbers, CVV, expiry, or passwords)
  return {
    id: sanitizePlainText(String(raw.id || ''), 30) || generateLocalId('KSH'),
    campId: sanitizePlainText(String(raw.campId || ''), 80),
    campName: sanitizePlainText(raw.campName, 100) || 'مخيم بري',
    campImage: getSafeCampImage(raw.campImage),
    region: sanitizePlainText(raw.region, 80),
    category: CATEGORY_OPTIONS.includes(raw.category) ? raw.category : CATEGORY_OPTIONS[0],
    checkIn: /^\d{4}-\d{2}-\d{2}$/.test(raw.checkIn) ? raw.checkIn : '',
    checkOut: /^\d{4}-\d{2}-\d{2}$/.test(raw.checkOut) ? raw.checkOut : '',
    nights,
    guests: Math.min(500, Math.max(1, Math.floor(Number(raw.guests) || 1))),
    pricing: {
      nightsCount: nights,
      subtotal,
      serviceFee,
      vat,
      total,
    },
    guestName: sanitizePlainText(raw.guestName, 100),
    phone: sanitizePlainText(raw.phone, 20),
    email: sanitizePlainText(raw.email, 120),
    notes: sanitizePlainText(raw.notes, 400),
    paymentMethod,
    status,
    createdAt: sanitizePlainText(raw.createdAt, 40) || new Date().toISOString(),
    renterProfileId: sanitizePlainText(raw.renterProfileId, 80) || renterProfileId,
  };
}

export function loadCustomCamps() {
  try {
    const { hostProfileId } = getRoleSessions();
    let raw = localStorage.getItem(HOST_CAMPS_KEY);
    let migrated = false;

    if (!raw) {
      const legacy = localStorage.getItem(LEGACY_CAMPS_KEY);
      if (legacy) {
        raw = legacy;
        migrated = true;
      }
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seenIds = new Set();
    const sanitized = [];
    for (const item of parsed) {
      const clean = sanitizeCampRecord(item, hostProfileId);
      if (clean && !seenIds.has(clean.id)) {
        seenIds.add(clean.id);
        sanitized.push(clean);
      }
    }

    if (migrated) {
      localStorage.setItem(HOST_CAMPS_KEY, JSON.stringify(sanitized));
      localStorage.removeItem(LEGACY_CAMPS_KEY);
    }
    return sanitized;
  } catch {
    return [];
  }
}

export function saveCustomCamps(camps) {
  try {
    const { hostProfileId } = getRoleSessions();
    const list = Array.isArray(camps) ? camps : [];
    const sanitized = list
      .map((item) => sanitizeCampRecord(item, hostProfileId))
      .filter(Boolean);
    localStorage.setItem(HOST_CAMPS_KEY, JSON.stringify(sanitized));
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
    const { renterProfileId } = getRoleSessions();
    let raw = localStorage.getItem(RENTER_BOOKINGS_KEY);
    let migrated = false;

    if (!raw) {
      const legacy = localStorage.getItem(LEGACY_BOOKINGS_KEY);
      if (legacy) {
        raw = legacy;
        migrated = true;
      }
    }

    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const seenIds = new Set();
    const sanitized = [];
    for (const item of parsed) {
      const clean = sanitizeBookingRecord(item, renterProfileId);
      if (clean && clean.checkIn && clean.checkOut && !seenIds.has(clean.id)) {
        seenIds.add(clean.id);
        sanitized.push(clean);
      }
    }

    if (migrated) {
      localStorage.setItem(RENTER_BOOKINGS_KEY, JSON.stringify(sanitized));
      localStorage.removeItem(LEGACY_BOOKINGS_KEY);
    }
    return sanitized;
  } catch {
    return [];
  }
}

export function saveBookings(bookings) {
  try {
    const { renterProfileId } = getRoleSessions();
    const list = Array.isArray(bookings) ? bookings : [];
    const sanitized = list
      .map((item) => sanitizeBookingRecord(item, renterProfileId))
      .filter(Boolean);
    localStorage.setItem(RENTER_BOOKINGS_KEY, JSON.stringify(sanitized));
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
  while (cursor < end && dates.length < 365) {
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
