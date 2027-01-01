// Creates the tables and dummy data as the application user.
// Use "--reset" to drop the existing tables first (deletes all data).
const fs = require('node:fs');
const path = require('node:path');
const oracledb = require('oracledb');

const TABLES = ['sessions', 'consultation_notes', 'symptom_analyses', 'closed_slots', 'appointments', 'patients', 'providers', 'clinics'];

const statements = (file) =>
  fs
    .readFileSync(path.join(__dirname, file), 'utf8')
    .replace(/^\s*--.*$/gm, '')
    .split(/;\s*$/m)
    .map((sql) => sql.trim())
    .filter(Boolean);

// The two OCI test accounts are read from .env so no real email is committed
async function addTestAccounts(connection) {
  const { SEED_PROVIDER_EMAIL, SEED_PATIENT_EMAIL } = process.env;
  if (!SEED_PROVIDER_EMAIL || !SEED_PATIENT_EMAIL) {
    throw new Error('Set SEED_PROVIDER_EMAIL and SEED_PATIENT_EMAIL in .env');
  }
  await connection.execute(
    `INSERT INTO providers (clinic_id, email, full_name, specialty, phone)
     SELECT id, :email, 'Dr. Nur Aisyah Rahman', 'General Practice', '012-0000000' FROM clinics WHERE name = 'Klinik Sejahtera'`,
    { email: SEED_PROVIDER_EMAIL.toLowerCase() }
  );
  await connection.execute(
    `INSERT INTO patients (clinic_id, email, full_name, date_of_birth, phone)
     SELECT id, :email, 'Ahmad Danial Ismail', DATE '2000-01-01', '013-0000000' FROM clinics WHERE name = 'Klinik Sejahtera'`,
    { email: SEED_PATIENT_EMAIL.toLowerCase() }
  );
}

async function main() {
  const connection = await oracledb.getConnection({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    connectString: process.env.DB_CONNECT_STRING,
  });
  try {
    if (process.argv.includes('--reset')) {
      for (const table of TABLES) {
        await connection.execute(`DROP TABLE IF EXISTS ${table} PURGE`);
      }
      console.log('Existing tables dropped.');
    }
    for (const sql of statements('schema.sql')) await connection.execute(sql);
    console.log('Tables created.');
    for (const sql of statements('seed.sql')) await connection.execute(sql);
    await addTestAccounts(connection);
    await connection.commit();
    console.log('Dummy data added.');
  } finally {
    await connection.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
