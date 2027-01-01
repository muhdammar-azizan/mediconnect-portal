const db = require('../config/db');

const COLUMNS = `p.id, p.full_name, p.email, p.phone, TO_CHAR(p.date_of_birth, 'YYYY-MM-DD') AS date_of_birth`;

// A provider can access patients of their clinic or patients with an appointment there
const IN_CLINIC = `(p.clinic_id = :clinicId OR EXISTS (
  SELECT 1 FROM appointments a JOIN providers pr ON pr.id = a.provider_id
  WHERE a.patient_id = p.id AND pr.clinic_id = :clinicId))`;

const listForClinic = (clinicId, search = '') =>
  db.query(
    `SELECT ${COLUMNS} FROM patients p
     WHERE ${IN_CLINIC} AND INSTR(LOWER(p.full_name || ' ' || p.email), :search) + :showAll > 0
     ORDER BY p.full_name`,
    { clinicId, search: search.toLowerCase() || '-', showAll: search ? 0 : 1 }
  );

const findForClinic = (id, clinicId) =>
  db.queryOne(`SELECT ${COLUMNS} FROM patients p WHERE p.id = :id AND ${IN_CLINIC}`, { id, clinicId });

const findById = (id) => db.queryOne(`SELECT ${COLUMNS} FROM patients p WHERE p.id = :id`, { id });

const create = (clinicId, data) =>
  db.execute(
    `INSERT INTO patients (clinic_id, full_name, email, phone, date_of_birth)
     VALUES (:clinicId, :fullName, :email, :phone, TO_DATE(:dateOfBirth, 'YYYY-MM-DD'))`,
    { clinicId, fullName: data.fullName, email: data.email, phone: data.phone, dateOfBirth: data.dateOfBirth }
  );

// Email is the login link, so it only changes while no identity is linked
const update = (id, data) =>
  db.execute(
    `UPDATE patients SET full_name = :fullName, phone = :phone,
       date_of_birth = TO_DATE(:dateOfBirth, 'YYYY-MM-DD'),
       email = CASE WHEN identity_id IS NULL THEN NVL(:email, email) ELSE email END
     WHERE id = :id`,
    { id, fullName: data.fullName, email: data.email || null, phone: data.phone, dateOfBirth: data.dateOfBirth }
  );

const remove = (id) => db.execute('DELETE FROM patients WHERE id = :id', { id });

module.exports = { listForClinic, findForClinic, findById, create, update, remove };
