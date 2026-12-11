import { DEFAULT_IMAGE_BY_TYPE, IMAGE_PRESETS } from '../data/camps';

const ALLOWED_GOOGLE_MAPS_HOSTS = new Set([
  'google.com',
  'www.google.com',
  'maps.google.com',
  'google.com.sa',
  'www.google.com.sa',
  'maps.google.com.sa',
  'maps.app.goo.gl',
  'goo.gl',
]);

const ALLOWED_LOCAL_IMAGES = new Set(IMAGE_PRESETS.map((p) => p.url));
const CAMP_TENT_PRESET_IMAGES = new Set(
  IMAGE_PRESETS.filter((p) => p.placeType === 'مخيم').map((p) => p.url)
);

const COORDS_REGEX = /^\s*(-?\d{1,2}(?:\.\d{1,8})?)\s*,\s*(-?\d{1,3}(?:\.\d{1,8})?)\s*$/;

const SAUDI_PHONE_REGEX = /^(?:05\d{8}|\+?9665\d{8})$/;

/**
 * Strips invisible control characters and trims excessive length to prevent
 * storage bloat or control-char spoofing.
 */
export function sanitizePlainText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validates Saudi mobile phone format (05XXXXXXXX or +9665XXXXXXXX).
 */
export function isValidSaudiPhone(value) {
  const cleaned = sanitizePlainText(value, 20).replace(/[\s-]/g, '');
  return SAUDI_PHONE_REGEX.test(cleaned);
}

/**
 * Strictly validates and normalizes a Google Maps URL or lat,lng coordinate pair.
 * Rejects javascript:, data:, http://, credential-bearing URLs, and non-Google domains.
 */
export function validateGoogleMapsInput(rawInput) {
  const cleaned = sanitizePlainText(rawInput, 600);
  if (!cleaned) {
    return {
      valid: false,
      error: 'يرجى إدخال رابط موقع المخيم على خرائط جوجل أو الإحداثيات.',
    };
  }

  // 1. Check strict coordinate pair: "25.2145, 46.6782"
  const coordMatch = cleaned.match(COORDS_REGEX);
  if (coordMatch) {
    const lat = Number(coordMatch[1]);
    const lng = Number(coordMatch[2]);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      const latDir = lat >= 0 ? 'N' : 'S';
      const lngDir = lng >= 0 ? 'E' : 'W';
      return {
        valid: true,
        url: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
        coordinates: `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`,
      };
    }
    return {
      valid: false,
      error: 'الإحداثيات خارج النطاق الجغرافي الصحيح (خط العرض بين -90 و 90، وخط الطول بين -180 و 180).',
    };
  }

  // 2. Otherwise must be a valid HTTPS URL on an official Google Maps domain
  let parsed;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      valid: false,
      error:
        'صيغة الرابط غير صحيحة. يُقبل فقط رابط https:// من خرائط جوجل (google.com/maps أو maps.app.goo.gl) أو إحداثيات مثل: 25.2145, 46.6782',
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'لأسباب أمنية، لا يُقبل إلا رابط آمن يبدأ بـ https:// فقط.',
    };
  }

  // Prevent userinfo spoofing such as https://google.com@evil.example
  if (parsed.username || parsed.password) {
    return {
      valid: false,
      error: 'الرابط المدخل يحتوي على صيغة غير مصرح بها.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_GOOGLE_MAPS_HOSTS.has(host)) {
    return {
      valid: false,
      error:
        'يُسمح فقط بروابط خرائط جوجل الرسمية (google.com/maps أو maps.google.com أو maps.app.goo.gl).',
    };
  }

  // Enforce /maps path on general google.com and goo.gl domains
  if (host === 'goo.gl' && !parsed.pathname.startsWith('/maps/')) {
    return {
      valid: false,
      error: 'يرجى استخدام رابط خرائط جوجل حصراً (goo.gl/maps/... أو maps.app.goo.gl/...).',
    };
  }

  if (
    (host === 'google.com' ||
      host === 'www.google.com' ||
      host === 'google.com.sa' ||
      host === 'www.google.com.sa') &&
    !parsed.pathname.startsWith('/maps')
  ) {
    return {
      valid: false,
      error: 'يجب أن يشير رابط google.com إلى مسار الخرائط (/maps).',
    };
  }

  return {
    valid: true,
    url: parsed.toString(),
    coordinates: null,
  };
}

/**
 * Runtime safe getter for rendering Google Maps links in UI components.
 * Guarantees that even tampered localStorage data can never produce javascript: or phishing URLs.
 */
export function getSafeGoogleMapsUrl(candidateUrl, fallbackRegion = 'المملكة العربية السعودية') {
  if (typeof candidateUrl === 'string' && candidateUrl.trim()) {
    const check = validateGoogleMapsInput(candidateUrl);
    if (check.valid) {
      return check.url;
    }
  }
  const safeQuery = sanitizePlainText(fallbackRegion, 120) || 'المملكة العربية السعودية';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(safeQuery)}`;
}

/**
 * Runtime safe getter for place images:
 * - Preserves any valid host-uploaded image (data:image/* or https:// image URL).
 * - Maps default images appropriately by placeType (modern building/pool for شاليه & استراحة,
 *   existing tent images for مخيم) without altering host-uploaded photos.
 */
export function getSafeCampImage(candidateUrl, placeType = 'مخيم') {
  const typeDefault = DEFAULT_IMAGE_BY_TYPE[placeType] || DEFAULT_IMAGE_BY_TYPE['مخيم'];

  if (typeof candidateUrl === 'string') {
    const trimmed = candidateUrl.trim();

    // Preserve host-uploaded base64 data URLs (PNG, JPEG, WebP, GIF)
    if (/^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(trimmed)) {
      return trimmed;
    }

    // Preserve host-uploaded external HTTPS image URLs
    if (trimmed.startsWith('https://')) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) {
          return parsed.toString();
        }
      } catch {
        // fall through to default
      }
    }

    // Local preset image handling: if place is شاليه or استراحة and had a default tent preset, use its type default
    if (ALLOWED_LOCAL_IMAGES.has(trimmed)) {
      if ((placeType === 'شاليه' || placeType === 'استراحة') && CAMP_TENT_PRESET_IMAGES.has(trimmed)) {
        return typeDefault;
      }
      return trimmed;
    }
  }

  return typeDefault;
}
