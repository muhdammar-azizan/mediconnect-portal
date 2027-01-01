// Appointment times are stored as Malaysia local time, without time zone conversion
const TIME_ZONE = 'Asia/Kuala_Lumpur';

// 30-minute slots from 09:00 to 16:30
const SLOT_TIMES = Array.from({ length: 16 }, (_, index) => {
  const minutes = 9 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
});

// Returns the current local time as YYYY-MM-DDTHH:MM
function nowLocal() {
  return new Date().toLocaleString('sv-SE', { timeZone: TIME_ZONE }).slice(0, 16).replace(' ', 'T');
}

const today = () => nowLocal().slice(0, 10);

const formatDateTime = (value) =>
  new Date(`${value}:00Z`).toLocaleString('en-GB', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' });

module.exports = { SLOT_TIMES, nowLocal, today, formatDateTime };
