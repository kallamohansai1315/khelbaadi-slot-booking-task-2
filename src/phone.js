// Indian mobile numbers. booking-rules.md section 4.
// Customers type the same number in many ways; we always store 10 digits.

/** Returns the 10-digit mobile number, or null if invalid. */
export function normalisePhone(raw) {
  if (typeof raw !== 'string') return null;

  // Remove spaces and hyphens.
  let phone = raw.replace(/[\s-]/g, '');

  // Remove country code or leading zero.
  if (phone.startsWith('+91')) {
    phone = phone.slice(3);
  } else if (/^91\d{10}$/.test(phone)) {
    phone = phone.slice(2);
  } else if (/^0\d{10}$/.test(phone)) {
    phone = phone.slice(1);
  }

  // Validate the remaining 10-digit mobile number.
  return /^[6-9]\d{9}$/.test(phone) ? phone : null;
}