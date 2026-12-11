import {
  CATEGORY_OPTIONS,
  INITIAL_CAMPS,
  PLACE_TYPE_OPTIONS,
  PRICING_TYPE_OPTIONS,
  REGION_OPTIONS,
} from '../data/camps';
import {
  getSafeCampImage,
  getSafeGoogleMapsUrl,
  sanitizePlainText,
  validateGoogleMapsInput,
} from './security';
import { supabase } from './supabase';

const RENTER_BOOKINGS_KEY = 'kashta_renter_bookings_v2';
const HOST_CAMPS_KEY = 'kashta_host_camps_v2';
const ROLE_SESSIONS_KEY = 'kashta_role_sessions_v1';

// Legacy v1 keys for one-time sanitized migration
const LEGACY_BOOKINGS_KEY = 'kashta_bookings_v1';
const LEGACY_CAMPS_KEY = 'kashta_custom_camps_v1';

const INITIAL_CAMP_IDS = new Set(INITIAL_CAMPS.map((c) => c.id));
const ALLOWED_PRICING_TYPES = new Set(PRICING_TYPE_OPTIONS.map((p) => p.id));
const ALLOWED_PAYMENT_LABELS = new Set([
  'مدى (Mada)',
  'Apple Pay',
  'Visa / Mastercard',
  'حسب الاتفاق مع المؤجر',
]);

function generateLocalId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Returns the Arabic pricing unit label for a camp (e.g., 'يومي', 'أسبوعي', 'شهري', 'حسب الباقة').
 */
export function getPricingUnitLabel(campOrType, customLabel = '') {
  const type =
    typeof campOrType === 'string'
      ? campOrType
      : campOrType?.pricingType || 'daily';
  const pkgLabel =
    typeof campOrType === 'object'
      ? sanitizePlainText(campOrType?.customPackageLabel, 60)
      : sanitizePlainText(customLabel, 60);

  if (type === 'custom' && pkgLabel) {
    return pkgLabel;
  }
  const found = PRICING_TYPE_OPTIONS.find((opt) => opt.id === type);
  return found ? found.unitLabel : 'يومي';
}

/**
 * Formats a camp's display price and unit, supporting flexible/negotiable (0) prices.
 */
export function formatCampPriceDisplay(camp) {
  const price = Number(camp?.pricePerNight || 0);
  const unitLabel = getPricingUnitLabel(camp);
  if (!Number.isFinite(price) || price <= 0) {
    return {
      isFlexible: true,
      mainText: 'حسب الاتفاق / السعر المحدد',
      shortText: 'حسب الاتفاق',
      unitLabel,
    };
  }
  return {
    isFlexible: false,
    mainText: formatSAR(price),
    shortText: formatSAR(price),
    unitLabel,
  };
}

export function sanitizeExtraServices(rawList) {
  if (!Array.isArray(rawList)) return [];
  const cleaned = [];
  for (let i = 0; i < rawList.length && cleaned.length < 15; i++) {
    const item = rawList[i];
    if (!item) continue;
    if (typeof item === 'string') {
      const name = sanitizePlainText(item, 80);
      if (name) {
        cleaned.push({ id: `ext-${i}-${Date.now()}`, name, price: 0 });
      }
      continue;
    }
    if (typeof item === 'object') {
      const name = sanitizePlainText(item.name, 80);
      if (!name) continue;
      const numPrice = Number(item.price);
      const price = Number.isFinite(numPrice) && numPrice > 0 ? Math.min(50000, numPrice) : 0;
      cleaned.push({
        id: sanitizePlainText(String(item.id || `ext-${i}`), 40) || `ext-${i}`,
        name,
        price,
      });
    }
  }
  return cleaned;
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

export function sanitizeCampRecord(raw, hostProfileId) {
  if (!raw || typeof raw !== 'object') return null;

  const rawId = sanitizePlainText(String(raw.id ?? ''), 80);
  let safeId = rawId;
  if (!safeId || INITIAL_CAMP_IDS.has(safeId)) {
    safeId = generateLocalId('custom-camp');
  } else if (!safeId.startsWith('custom-camp-')) {
    safeId = `custom-camp-${safeId}`;
  }

  const regionVal = raw.region;
  const region = REGION_OPTIONS.includes(regionVal) ? regionVal : REGION_OPTIONS[0];
  const categoryVal = raw.category;
  const category = CATEGORY_OPTIONS.includes(categoryVal) ? categoryVal : CATEGORY_OPTIONS[0];
  const rawPlaceType = sanitizePlainText(String(raw.placeType ?? raw.place_type ?? ''), 20);
  const placeType = PLACE_TYPE_OPTIONS.includes(rawPlaceType) ? rawPlaceType : 'مخيم';

  const rawPrice = raw.pricePerNight ?? raw.price_per_night;
  const parsedPrice = Number(rawPrice);
  const pricePerNight =
    Number.isFinite(parsedPrice) && parsedPrice >= 0
      ? Math.min(100000, parsedPrice)
      : 0;

  const rawPricingType = sanitizePlainText(
    String(raw.pricingType ?? raw.pricing_type ?? 'daily'),
    30
  );
  const pricingType = ALLOWED_PRICING_TYPES.has(rawPricingType) ? rawPricingType : 'daily';
  const customPackageLabel = sanitizePlainText(
    raw.customPackageLabel ?? raw.custom_package_label ?? '',
    60
  );

  const extraServices = sanitizeExtraServices(
    raw.extraServices ?? raw.extra_services ?? []
  );

  const capacity = Math.min(500, Math.max(2, Math.floor(Number(raw.capacity) || 20)));

  const rawAmenities = Array.isArray(raw.amenities)
    ? raw.amenities
    : typeof raw.amenities === 'string'
    ? raw.amenities.split(',').map((s) => s.trim())
    : [];

  const amenities = rawAmenities
    .map((a) => sanitizePlainText(String(a), 40))
    .filter(Boolean)
    .slice(0, 12);

  const rawMapUrl = raw.googleMapsUrl ?? raw.google_maps_url;
  const rawHostName = raw.hostName ?? raw.host_name;
  const rawReviewsCount = raw.reviewsCount ?? raw.reviews_count;
  const rawDistance = raw.distanceFromCity ?? raw.distance_from_city;
  const rawRoad = raw.roadAccess ?? raw.road_access;
  const rawHostProfile = raw.hostProfileId ?? raw.host_profile_id;

  return {
    id: safeId,
    dbId: rawId || safeId,
    placeType,
    name: sanitizePlainText(raw.name, 100) || 'مخيم بري',
    region,
    category,
    pricePerNight,
    pricingType,
    customPackageLabel,
    extraServices,
    capacity,
    rating: Math.min(5, Math.max(1, Number(raw.rating) || 5.0)),
    reviewsCount: Math.max(1, Math.floor(Number(rawReviewsCount) || 1)),
    image: getSafeCampImage(raw.image, placeType),
    hostName: sanitizePlainText(rawHostName, 80) || 'مؤجر معتمد',
    coordinates: sanitizePlainText(raw.coordinates, 60) || '25.2410° N, 46.6520° E',
    googleMapsUrl: getSafeGoogleMapsUrl(rawMapUrl, region),
    distanceFromCity:
      sanitizePlainText(rawDistance, 120) || 'وصول ميسر من الطريق الرئيسي',
    roadAccess: sanitizePlainText(rawRoad, 120) || 'طريق ممهد مناسب لجميع السيارات',
    amenities: amenities.length ? amenities : ['بيت شعر', 'جلسة نار'],
    bookedDates: Array.isArray(raw.bookedDates ?? raw.booked_dates)
      ? (raw.bookedDates ?? raw.booked_dates).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
      : [],
    description:
      sanitizePlainText(raw.description, 800) ||
      'مخيم بري مجهز بالكامل بأحدث وسائل الراحة والضيافة العربية الأصيلة.',
    isCustomHost: true,
    hostProfileId: sanitizePlainText(rawHostProfile, 80) || hostProfileId,
  };
}

export function sanitizeBookingRecord(raw, renterProfileId) {
  if (!raw || typeof raw !== 'object') return null;

  const checkIn = raw.checkIn ?? raw.check_in ?? '';
  const checkOut = raw.checkOut ?? raw.check_out ?? '';

  const nights = Math.min(
    60,
    Math.max(1, Math.floor(Number(raw.nights ?? raw.pricing?.nightsCount) || 1))
  );

  const flatTotal = Number(raw.total_price ?? raw.totalPrice ?? raw.total);
  const subtotal = Math.max(0, Number(raw.pricing?.subtotal ?? raw.subtotal) || 0);
  const extrasTotal = Math.max(0, Number(raw.pricing?.extrasTotal ?? raw.extras_total) || 0);
  const serviceFee = Math.max(0, Number(raw.pricing?.serviceFee ?? raw.service_fee) || 0);
  const vat = Math.max(0, Number(raw.pricing?.vat ?? raw.vat) || 0);
  const total = Math.max(
    0,
    Number(raw.pricing?.total) ||
      (Number.isFinite(flatTotal) && flatTotal >= 0
        ? flatTotal
        : subtotal + extrasTotal + serviceFee + vat)
  );
  const isFlexiblePrice = Boolean(raw.pricing?.isFlexiblePrice && total === 0);
  const unitLabel = sanitizePlainText(raw.pricing?.unitLabel ?? raw.unit_label ?? 'يومي', 60);
  const unitsCount = Math.max(1, Math.floor(Number(raw.pricing?.unitsCount) || nights));

  const selectedExtras = sanitizeExtraServices(
    raw.selectedExtras ?? raw.selected_extras ?? []
  );

  const rawPayment = raw.paymentMethod ?? raw.payment_method;
  const paymentMethod = ALLOWED_PAYMENT_LABELS.has(rawPayment)
    ? rawPayment
    : isFlexiblePrice
    ? 'حسب الاتفاق مع المؤجر'
    : 'مدى (Mada)';

  const status = raw.status === 'ملغي' ? 'ملغي' : 'مؤكد';

  const bookingPlaceType = PLACE_TYPE_OPTIONS.includes(raw.placeType ?? raw.place_type)
    ? (raw.placeType ?? raw.place_type)
    : 'مخيم';

  // Explicitly whitelist ONLY non-sensitive booking fields (never card numbers, CVV, expiry, or passwords)
  return {
    id: sanitizePlainText(String(raw.id || ''), 40) || generateLocalId('KSH'),
    campId: sanitizePlainText(String(raw.campId ?? raw.camp_id ?? ''), 80),
    placeType: bookingPlaceType,
    campName: sanitizePlainText(raw.campName ?? raw.camp_name, 100) || 'مخيم بري',
    campImage: getSafeCampImage(raw.campImage ?? raw.camp_image, bookingPlaceType),
    region: sanitizePlainText(raw.region, 80),
    category: CATEGORY_OPTIONS.includes(raw.category) ? raw.category : CATEGORY_OPTIONS[0],
    checkIn: /^\d{4}-\d{2}-\d{2}$/.test(checkIn) ? checkIn : '',
    checkOut: /^\d{4}-\d{2}-\d{2}$/.test(checkOut) ? checkOut : '',
    nights,
    guests: Math.min(500, Math.max(1, Math.floor(Number(raw.guests) || 1))),
    selectedExtras,
    pricing: {
      nightsCount: nights,
      unitsCount,
      unitLabel,
      subtotal,
      extrasTotal,
      serviceFee,
      vat,
      total,
      isFlexiblePrice,
    },
    guestName: sanitizePlainText(raw.guestName ?? raw.guest_name, 100),
    phone: sanitizePlainText(raw.phone, 20),
    email: sanitizePlainText(raw.email, 120),
    notes: sanitizePlainText(raw.notes, 400),
    paymentMethod,
    status,
    createdAt:
      sanitizePlainText(raw.createdAt ?? raw.created_at, 40) || new Date().toISOString(),
    renterProfileId:
      sanitizePlainText(raw.renterProfileId ?? raw.renter_profile_id, 80) || renterProfileId,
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

/* ============================================================================
 * Supabase Live Database Integration (with automatic localStorage fallback)
 * ========================================================================== */

function toSupabaseCampRow(camp, includeExtended = true) {
  const base = {
    id: camp.id,
    name: camp.name,
    region: camp.region,
    category: camp.category,
    price_per_night: camp.pricePerNight,
    capacity: camp.capacity,
    rating: camp.rating,
    reviews_count: camp.reviewsCount,
    image: camp.image,
    host_name: camp.hostName,
    coordinates: camp.coordinates,
    google_maps_url: camp.googleMapsUrl,
    distance_from_city: camp.distanceFromCity,
    road_access: camp.roadAccess,
    amenities: camp.amenities,
    description: camp.description,
    host_profile_id: camp.hostProfileId,
  };
  if (includeExtended) {
    base.place_type = camp.placeType || 'مخيم';
    base.pricing_type = camp.pricingType;
    base.custom_package_label = camp.customPackageLabel;
    base.extra_services = camp.extraServices;
  }
  return base;
}

function toSupabaseBookingRow(booking, includeExtended = true) {
  const base = {
    id: booking.id,
    camp_id: booking.campId,
    camp_name: booking.campName,
    camp_image: booking.campImage,
    region: booking.region,
    category: booking.category,
    check_in: booking.checkIn,
    check_out: booking.checkOut,
    nights: booking.nights,
    guests: booking.guests,
    total_price: booking.pricing?.total ?? 0,
    pricing: booking.pricing,
    guest_name: booking.guestName,
    phone: booking.phone,
    email: booking.email,
    notes: booking.notes,
    payment_method: booking.paymentMethod,
    status: booking.status,
    created_at: booking.createdAt,
    renter_profile_id: booking.renterProfileId,
  };
  if (includeExtended) {
    base.selected_extras = booking.selectedExtras;
  }
  return base;
}

/**
 * Fetches custom camps from the `camps` table in Supabase, sanitizes all fields
 * and Google Maps URLs via security.js rules, and merges/falls back to localStorage.
 */
export async function fetchCampsFromSupabase() {
  const localCamps = loadCustomCamps();
  if (!supabase) return localCamps;

  try {
    const { hostProfileId } = getRoleSessions();
    const { data, error } = await supabase
      .from('camps')
      .select('*')
      .order('id', { ascending: false });

    if (error || !Array.isArray(data)) {
      return localCamps;
    }

    const mergedMap = new Map();
    for (const row of data) {
      const clean = sanitizeCampRecord(row, hostProfileId);
      if (clean && !INITIAL_CAMP_IDS.has(clean.id)) {
        mergedMap.set(clean.id, clean);
      }
    }
    for (const local of localCamps) {
      if (!mergedMap.has(local.id)) {
        mergedMap.set(local.id, local);
      }
    }

    const merged = Array.from(mergedMap.values());
    saveCustomCamps(merged);
    return merged;
  } catch {
    return localCamps;
  }
}

/**
 * Strictly validates Google Maps URL first (rejecting invalid URLs before touching
 * localStorage or Supabase), then inserts into Supabase `camps` table with fallback.
 */
export async function insertCampToSupabase(rawCamp) {
  const rawMapUrl = rawCamp?.googleMapsUrl ?? rawCamp?.google_maps_url ?? '';
  const mapValidation = validateGoogleMapsInput(rawMapUrl);
  if (!mapValidation.valid) {
    return {
      camp: null,
      syncedToCloud: false,
      validationError: mapValidation.error,
    };
  }

  const { hostProfileId } = getRoleSessions();
  const cleanCamp = sanitizeCampRecord(
    {
      ...rawCamp,
      googleMapsUrl: mapValidation.url,
      coordinates: mapValidation.coordinates || rawCamp?.coordinates,
    },
    hostProfileId
  );

  if (!cleanCamp) {
    return { camp: null, syncedToCloud: false, validationError: 'بيانات المخيم غير صالحة.' };
  }

  const existingLocal = loadCustomCamps();
  const updatedLocal = [cleanCamp, ...existingLocal.filter((c) => c.id !== cleanCamp.id)];
  saveCustomCamps(updatedLocal);

  if (!supabase) {
    return { camp: cleanCamp, syncedToCloud: false };
  }

  try {
    let { data, error } = await supabase
      .from('camps')
      .insert([toSupabaseCampRow(cleanCamp, true)])
      .select()
      .maybeSingle();

    if (error && error.code === 'PGRST204') {
      const retry = await supabase
        .from('camps')
        .insert([toSupabaseCampRow(cleanCamp, false)])
        .select()
        .maybeSingle();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return { camp: cleanCamp, syncedToCloud: false, error };
    }
    const savedCamp = data
      ? sanitizeCampRecord({ ...cleanCamp, ...data }, hostProfileId) || cleanCamp
      : cleanCamp;
    saveCustomCamps([savedCamp, ...existingLocal.filter((c) => c.id !== cleanCamp.id)]);
    return { camp: savedCamp, syncedToCloud: true };
  } catch (error) {
    return { camp: cleanCamp, syncedToCloud: false, error };
  }
}

/**
 * Updates an existing custom place in localStorage and Supabase `camps` table.
 */
export async function updateCampInSupabase(rawCamp) {
  const rawMapUrl = rawCamp?.googleMapsUrl ?? rawCamp?.google_maps_url ?? '';
  const mapValidation = validateGoogleMapsInput(rawMapUrl);
  if (!mapValidation.valid) {
    return {
      camp: null,
      syncedToCloud: false,
      validationError: mapValidation.error,
    };
  }

  const { hostProfileId } = getRoleSessions();
  const cleanCamp = sanitizeCampRecord(
    {
      ...rawCamp,
      googleMapsUrl: mapValidation.url,
      coordinates: mapValidation.coordinates || rawCamp?.coordinates,
    },
    hostProfileId
  );

  if (!cleanCamp) {
    return { camp: null, syncedToCloud: false, validationError: 'بيانات المكان غير صالحة.' };
  }

  const existingLocal = loadCustomCamps();
  const updatedLocal = existingLocal.some((c) => c.id === cleanCamp.id)
    ? existingLocal.map((c) => (c.id === cleanCamp.id ? cleanCamp : c))
    : [cleanCamp, ...existingLocal];
  saveCustomCamps(updatedLocal);

  if (!supabase) {
    return { camp: cleanCamp, syncedToCloud: false };
  }

  try {
    const dbTargetId = cleanCamp.dbId || cleanCamp.id;
    let { data, error } = await supabase
      .from('camps')
      .update(toSupabaseCampRow(cleanCamp, true))
      .eq('id', dbTargetId)
      .select()
      .maybeSingle();

    if (error && error.code === 'PGRST204') {
      const retry = await supabase
        .from('camps')
        .update(toSupabaseCampRow(cleanCamp, false))
        .eq('id', dbTargetId)
        .select()
        .maybeSingle();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return { camp: cleanCamp, syncedToCloud: false, error };
    }
    const savedCamp = data
      ? sanitizeCampRecord({ ...cleanCamp, ...data }, hostProfileId) || cleanCamp
      : cleanCamp;
    saveCustomCamps(
      existingLocal.some((c) => c.id === cleanCamp.id)
        ? existingLocal.map((c) => (c.id === cleanCamp.id ? savedCamp : c))
        : [savedCamp, ...existingLocal]
    );
    return { camp: savedCamp, syncedToCloud: true };
  } catch (error) {
    return { camp: cleanCamp, syncedToCloud: false, error };
  }
}

/**
 * Deletes a custom camp directly from the Supabase `camps` table and localStorage.
 */
export async function deleteCampFromSupabase(campId) {
  const existingLocal = loadCustomCamps();
  const target = existingLocal.find((c) => c.id === campId);
  const updatedLocal = existingLocal.filter((c) => c.id !== campId);
  saveCustomCamps(updatedLocal);

  if (!supabase) {
    return { syncedToCloud: false };
  }

  try {
    const dbTargetId = target?.dbId || campId;
    const { error } = await supabase.from('camps').delete().eq('id', dbTargetId);
    return { syncedToCloud: !error, error };
  } catch (error) {
    return { syncedToCloud: false, error };
  }
}

/**
 * Fetches bookings from the Supabase `bookings` table, sanitizes every field,
 * and falls back to localStorage if offline or unavailable.
 */
export async function fetchBookingsFromSupabase() {
  const localBookings = loadBookings();
  if (!supabase) return localBookings;

  try {
    const { renterProfileId } = getRoleSessions();
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !Array.isArray(data)) {
      return localBookings;
    }

    const mergedMap = new Map();
    for (const row of data) {
      const clean = sanitizeBookingRecord(row, renterProfileId);
      if (clean && clean.checkIn && clean.checkOut) {
        mergedMap.set(clean.id, clean);
      }
    }
    for (const local of localBookings) {
      if (!mergedMap.has(local.id)) {
        mergedMap.set(local.id, local);
      }
    }

    const merged = Array.from(mergedMap.values());
    saveBookings(merged);
    return merged;
  } catch {
    return localBookings;
  }
}

/**
 * Inserts a confirmed booking directly into the Supabase `bookings` table
 * (strictly excluding sensitive payment card fields) with localStorage fallback.
 */
export async function insertBookingToSupabase(rawBooking) {
  const { renterProfileId } = getRoleSessions();
  const cleanBooking = sanitizeBookingRecord(rawBooking, renterProfileId);
  if (!cleanBooking) {
    return { booking: null, syncedToCloud: false };
  }

  const existingLocal = loadBookings();
  const updatedLocal = [cleanBooking, ...existingLocal.filter((b) => b.id !== cleanBooking.id)];
  saveBookings(updatedLocal);

  if (!supabase) {
    return { booking: cleanBooking, syncedToCloud: false };
  }

  try {
    let { data, error } = await supabase
      .from('bookings')
      .insert([toSupabaseBookingRow(cleanBooking, true)])
      .select()
      .maybeSingle();

    if (error && error.code === 'PGRST204') {
      const retry = await supabase
        .from('bookings')
        .insert([toSupabaseBookingRow(cleanBooking, false)])
        .select()
        .maybeSingle();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return { booking: cleanBooking, syncedToCloud: false, error };
    }
    const savedBooking = data
      ? sanitizeBookingRecord({ ...cleanBooking, ...data }, renterProfileId) || cleanBooking
      : cleanBooking;
    saveBookings([savedBooking, ...existingLocal.filter((b) => b.id !== cleanBooking.id)]);
    return { booking: savedBooking, syncedToCloud: true };
  } catch (error) {
    return { booking: cleanBooking, syncedToCloud: false, error };
  }
}

/**
 * Updates booking status to cancelled ('ملغي') in Supabase `bookings` table and localStorage.
 */
export async function cancelBookingInSupabase(bookingId) {
  const existingLocal = loadBookings();
  const updatedLocal = existingLocal.map((b) =>
    b.id === bookingId ? { ...b, status: 'ملغي' } : b
  );
  saveBookings(updatedLocal);

  if (!supabase) {
    return { bookings: updatedLocal, syncedToCloud: false };
  }

  try {
    const { error } = await supabase
      .from('bookings')
      .update({ status: 'ملغي' })
      .eq('id', bookingId);
    return { bookings: updatedLocal, syncedToCloud: !error, error };
  } catch (error) {
    return { bookings: updatedLocal, syncedToCloud: false, error };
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
