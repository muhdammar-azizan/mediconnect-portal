const db = require('../config/db');

const ROLE_GROUPS = { 'Healthcare-Providers': 'PROVIDER', Patients: 'PATIENT' };
const TABLES = { PROVIDER: 'providers', PATIENT: 'patients' };

// A user must belong to exactly one of the two role groups
function roleFromClaims(claims) {
  const groups = Array.isArray(claims.groups) ? claims.groups : [];
  const names = groups.map((group) => (typeof group === 'string' ? group : group.name || group.display));
  const roles = [...new Set(names.map((name) => ROLE_GROUPS[name]).filter(Boolean))];
  return roles.length === 1 ? roles[0] : null;
}

// Link the OCI identity to a portal record, by identity id first and then by email
async function linkAccount(role, claims) {
  const table = TABLES[role];
  const identityId = claims.sub;
  const email = String(claims.email || claims.sub).toLowerCase();

  const linked = await db.queryOne(`SELECT id FROM ${table} WHERE identity_id = :identityId`, { identityId });
  if (linked) return linked.id;

  const match = await db.queryOne(
    `SELECT id FROM ${table} WHERE LOWER(email) = :email AND identity_id IS NULL`,
    { email }
  );
  if (!match) return null;

  await db.execute(`UPDATE ${table} SET identity_id = :identityId WHERE id = :id`, { identityId, id: match.id });
  return match.id;
}

function findProfile(role, id) {
  if (role === 'PROVIDER') {
    return db.queryOne(
      `SELECT p.id, p.full_name, p.email, p.clinic_id, c.name AS clinic_name
       FROM providers p JOIN clinics c ON c.id = p.clinic_id WHERE p.id = :id`,
      { id }
    );
  }
  return db.queryOne('SELECT id, full_name, email FROM patients WHERE id = :id', { id });
}

module.exports = { roleFromClaims, linkAccount, findProfile };
