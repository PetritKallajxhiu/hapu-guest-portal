/**
 * Links built from host-entered data. Hosts type phone numbers, URLs and
 * addresses freely, so each helper accepts only what it can turn into a safe,
 * working link and returns null otherwise (the value is then shown as text).
 */

/** An absolute http(s) URL, else null: never `javascript:`, `data:` or relative paths. */
export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

/** `tel:` link for a phone number as hosts write it ("+355 69 123 4567", "(069) 123-4567"). */
export function telHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 3 || digits.length > 15) return null;
  return `tel:${trimmed.startsWith('+') ? '+' : ''}${digits}`;
}

/** WhatsApp chat link for an E.164 number. */
export function whatsappHref(e164: string | null | undefined): string | null {
  if (!e164) return null;
  const digits = e164.replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 15 ? `https://wa.me/${digits}` : null;
}

export function mailtoHref(email: string | null | undefined): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  return /^[^\s@/?#]+@[^\s@/?#]+\.[^\s@/?#]+$/.test(trimmed)
    ? `mailto:${encodeURIComponent(trimmed).replace('%40', '@')}`
    : null;
}

/**
 * A map link for coordinates. A web URL works on every phone (it opens the
 * maps app when one is installed); nothing is requested until the guest taps.
 */
export function mapsHref(location: { lat: number; lng: number } | null | undefined): string | null {
  if (!location) return null;
  const { lat, lng } = location;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
    return null;
  return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}
