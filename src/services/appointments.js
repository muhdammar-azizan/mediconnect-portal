const oracledb = require('oracledb');
const db = require('../config/db');

const SELECT = `SELECT a.id, a.patient_id, a.provider_id, a.status, a.reason, a.symptoms,
    TO_CHAR(a.start_time, 'YYYY-MM-DD"T"HH24:MI') AS start_time,
    p.full_name AS patient_name, pr.full_name AS provider_name, pr.specialty
  FROM appointments a
  JOIN patients p ON p.id = a.patient_id
  JOIN providers pr ON pr.id = a.provider_id`;

// The owner column comes from the signed-in role, never from user input
const ownerColumn = (role) => (role === 'PROVIDER' ? 'a.provider_id' : 'a.patient_id');

const listFor = (role, userId) =>
  db.query(`${SELECT} WHERE ${ownerColumn(role)} = :userId ORDER BY a.start_time DESC`, { userId });

const findFor = (role, userId, id) =>
  db.queryOne(`${SELECT} WHERE a.id = :id AND ${ownerColumn(role)} = :userId`, { id, userId });

async function create(data) {
  const result = await db.execute(
    `INSERT INTO appointments (patient_id, provider_id, start_time, reason, symptoms, status)
     VALUES (:patientId, :providerId, TO_TIMESTAMP(:startTime, 'YYYY-MM-DD"T"HH24:MI'), :reason, :symptoms, :status)
     RETURNING id INTO :id`,
    {
      patientId: data.patientId,
      providerId: data.providerId,
      startTime: data.startTime,
      reason: data.reason,
      symptoms: data.symptoms,
      status: data.status,
      id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
    }
  );
  return result.outBinds.id[0];
}

const update = (id, data) =>
  db.execute(
    `UPDATE appointments SET start_time = TO_TIMESTAMP(:startTime, 'YYYY-MM-DD"T"HH24:MI'),
       reason = :reason, symptoms = :symptoms, status = :status, updated_at = SYSTIMESTAMP
     WHERE id = :id`,
    { id, startTime: data.startTime, reason: data.reason, symptoms: data.symptoms, status: data.status }
  );

const cancel = (id) =>
  db.execute("UPDATE appointments SET status = 'CANCELLED', updated_at = SYSTIMESTAMP WHERE id = :id", { id });

const remove = (id) => db.execute('DELETE FROM appointments WHERE id = :id', { id });

module.exports = { listFor, findFor, create, update, cancel, remove };
