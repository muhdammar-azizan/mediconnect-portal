const db = require('../config/db');

const SELECT = `SELECT p.id, p.full_name, p.email, p.phone, p.specialty, c.name AS clinic_name
  FROM providers p JOIN clinics c ON c.id = p.clinic_id`;

const listForClinic = (clinicId) =>
  db.query(`${SELECT} WHERE p.clinic_id = :clinicId ORDER BY p.full_name`, { clinicId });

const search = (term = '') =>
  db.query(
    `${SELECT} WHERE INSTR(LOWER(p.full_name || ' ' || p.specialty || ' ' || c.name), :term) + :showAll > 0
     ORDER BY p.full_name`,
    { term: term.toLowerCase() || '-', showAll: term ? 0 : 1 }
  );

const findForClinic = (id, clinicId) =>
  db.queryOne(`${SELECT} WHERE p.id = :id AND p.clinic_id = :clinicId`, { id, clinicId });

const create = (clinicId, data) =>
  db.execute(
    `INSERT INTO providers (clinic_id, full_name, email, phone, specialty)
     VALUES (:clinicId, :fullName, :email, :phone, :specialty)`,
    { clinicId, fullName: data.fullName, email: data.email, phone: data.phone, specialty: data.specialty }
  );

const update = (id, data) =>
  db.execute(
    `UPDATE providers SET full_name = :fullName, phone = :phone, specialty = :specialty,
       email = CASE WHEN identity_id IS NULL THEN NVL(:email, email) ELSE email END
     WHERE id = :id`,
    { id, fullName: data.fullName, email: data.email || null, phone: data.phone, specialty: data.specialty }
  );

const remove = (id) => db.execute('DELETE FROM providers WHERE id = :id', { id });

module.exports = { listForClinic, search, findForClinic, create, update, remove };
