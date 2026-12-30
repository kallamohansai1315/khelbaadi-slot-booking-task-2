// Format money and time for the booking page.

export function formatRupees(paise) {
  const rupees = paise / 100;

  const hasPaise = paise % 100 !== 0;

  return '₹' + new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatHour(time) {
  const hour = Number(time.split(':')[0]);

  if (hour === 24) return 'midnight';
  if (hour === 12) return '12 noon';
  if (hour === 0) return '12 am';

  if (hour < 12) return `${hour} am`;

  return `${hour - 12} pm`;
}