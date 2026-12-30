# Bug log

| # | Complaint(s) | Symptom (what people saw) | Root cause (file, function, why it was wrong) | Fix | Test that proves it |
|---|---|---|---|---|---|
| 1 | C2 | Vijay Nagar did not show the Saturday 23:00 slot. | `src/slots.js`, `openHours()`: the function used the normal closing time and ignored venue-specific late closing hours. | Added support for `venue.lateClose` based on the configured weekdays. | `test/slots.test.js`: "VN-C1 on a Saturday also has the late 23:00 slot" |
| 2 | C3 | Thursday 17:00 box cricket showed the off-peak price instead of the peak price. | `src/pricing.js`, `priceFor()`: the peak pricing condition used an incorrect hour boundary. | Changed the peak pricing condition to start at 17:00 and end before 23:00. | `test/pricing.test.js`: "weekday box cricket: off-peak before 17:00, peak from 17:00" |
| 3 | Pricing | Special weekdays did not receive the ₹200 surcharge. | `src/pricing.js`, `priceFor()`: special dates were stored as objects, but the code checked them as strings. | Used `.some()` to compare each special date object's `date` property with the requested date. | `test/pricing.test.js`: "a special date on a weekday adds Rs 200" |
| 4 | C5 | Valid Indian mobile numbers with +91, 91 or 0 prefixes were rejected. | `src/phone.js`, `normalisePhone()`: the function only accepted a plain 10-digit number. | Added prefix and separator normalization before validating the 10-digit mobile number. | `test/holds.test.js`: "invalid phone numbers are refused with 400 INVALID_PHONE" |
| 5 | Formatting | Prices were displayed in paise instead of rupees and used incorrect formatting. | `public/format.js`, `formatRupees()`: the amount was not converted from paise to rupees. | Divided the amount by 100 and added Indian number grouping with optional paise. | `test/format.test.js`: "paise are shown as rupees"; "large amounts use Indian grouping (lakh and crore)"; "paise are shown only when they are not zero" |
| 6 | Booking expiry and confirmation | Expired holds blocked slots, expired holds could be confirmed, and repeated confirmation created different booking references. | `src/holds.js`, `createHold()` and `confirmHold()`: expiry was not checked correctly and existing bookings were not reused. | Released expired holds, checked expiry during confirmation, and returned the existing booking for repeated confirmation. | `test/holds.test.js`: "when a hold expires, the slot is free again"; "confirming at or after expiry gives 410 HOLD_EXPIRED"; "confirming twice returns the same booking (safe to retry)" |
| 7 | Concurrent booking | Multiple customers could hold the same slot simultaneously. | `src/holds.js`, `createHold()`: checking availability before inserting was not sufficient to prevent simultaneous requests. | Added a database-level unique partial index for active and confirmed holds. | `test/holds.test.js`: "twenty people press Hold on the same slot at the same moment: exactly one wins" |

## The migration I added

File: `db/migrations/002_booking_constraints.sql`

This migration creates:

- `one_live_hold_per_slot`: a unique partial index on `holds.slot_id` for active and confirmed holds.
- `one_booking_per_hold`: a unique index on `bookings.hold_id` to prevent multiple bookings from the same hold.

JavaScript availability checks alone cannot guarantee that two simultaneous requests will not both pass the check before either inserts a record. The database-level unique index provides the final protection against duplicate active or confirmed holds.

## Replay results

- Self-check day 2026-11-28:
  Every response matches what was expected.
  Fingerprint: 43ce276db1

- Proof day 2026-12-05:
  Fingerprint: c81cc53bd3

## One thing I learned

I learned that checking booking availability in JavaScript alone is not enough to prevent simultaneous bookings. Database constraints are important for maintaining data integrity. I also learned how to handle expired holds, normalize phone numbers, and test application behaviour using automated tests.