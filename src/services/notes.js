const db = require('../config/db');

const findByAppointment = (appointmentId) =>
  db.queryOne('SELECT notes, prescription FROM consultation_notes WHERE appointment_id = :appointmentId', {
    appointmentId,
  });

const save = (appointmentId, data) =>
  db.execute(
    `MERGE INTO consultation_notes t USING (SELECT :appointmentId AS appointment_id FROM dual) s
     ON (t.appointment_id = s.appointment_id)
     WHEN MATCHED THEN UPDATE SET t.notes = :notes, t.prescription = :prescription
     WHEN NOT MATCHED THEN INSERT (appointment_id, notes, prescription)
       VALUES (s.appointment_id, :notes, :prescription)`,
    { appointmentId, notes: data.notes, prescription: data.prescription }
  );

const remove = (appointmentId) =>
  db.execute('DELETE FROM consultation_notes WHERE appointment_id = :appointmentId', { appointmentId });

module.exports = { findByAppointment, save, remove };
