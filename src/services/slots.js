const db = require('../config/db');
const { SLOT_TIMES, nowLocal } = require('../utils/time');

async function listDay(providerId, date, ignoreAppointmentId = 0) {
  const booked = await db.query(
    `SELECT TO_CHAR(start_time, 'HH24:MI') AS time FROM appointments
     WHERE provider_id = :providerId AND status <> 'CANCELLED' AND id <> :ignoreId
       AND TO_CHAR(start_time, 'YYYY-MM-DD') = :day`,
    { providerId, day: date, ignoreId: ignoreAppointmentId }
  );
  const closed = await db.query(
    `SELECT TO_CHAR(start_time, 'HH24:MI') AS time FROM closed_slots
     WHERE provider_id = :providerId AND TO_CHAR(start_time, 'YYYY-MM-DD') = :day`,
    { providerId, day: date }
  );
  const bookedTimes = new Set(booked.map((row) => row.time));
  const closedTimes = new Set(closed.map((row) => row.time));
  const now = nowLocal();

  return SLOT_TIMES.map((time) => {
    let state = 'open';
    if (bookedTimes.has(time)) state = 'booked';
    else if (closedTimes.has(time)) state = 'closed';
    else if (`${date}T${time}` <= now) state = 'past';
    return { time, state };
  });
}

const close = (providerId, startTime) =>
  db.execute(
    `INSERT INTO closed_slots (provider_id, start_time)
     VALUES (:providerId, TO_TIMESTAMP(:startTime, 'YYYY-MM-DD"T"HH24:MI'))`,
    { providerId, startTime }
  );

const open = (providerId, startTime) =>
  db.execute(
    `DELETE FROM closed_slots
     WHERE provider_id = :providerId AND start_time = TO_TIMESTAMP(:startTime, 'YYYY-MM-DD"T"HH24:MI')`,
    { providerId, startTime }
  );

module.exports = { listDay, close, open };
