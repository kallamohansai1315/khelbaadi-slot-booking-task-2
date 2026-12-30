-- A slot can have only one active hold or confirmed booking.
CREATE UNIQUE INDEX one_live_hold_per_slot
ON holds (slot_id)
WHERE status IN ('active', 'confirmed');

-- A hold can create only one booking.
CREATE UNIQUE INDEX one_booking_per_hold
ON bookings (hold_id);