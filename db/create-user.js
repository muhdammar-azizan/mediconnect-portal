// Run once: creates the application user, so the app never connects as ADMIN
const oracledb = require('oracledb');

async function main() {
  const { DB_USER, DB_PASSWORD, DB_ADMIN_PASSWORD, DB_CONNECT_STRING } = process.env;
  if (!DB_USER || !DB_PASSWORD || !DB_ADMIN_PASSWORD || !DB_CONNECT_STRING) {
    throw new Error('Set DB_USER, DB_PASSWORD, DB_ADMIN_PASSWORD and DB_CONNECT_STRING in .env');
  }
  // Identifiers and passwords cannot be bound in DDL, so they are validated first
  if (!/^[A-Za-z][A-Za-z0-9_]{2,29}$/.test(DB_USER) || DB_USER.toUpperCase() === 'ADMIN') {
    throw new Error('DB_USER must be a new user name such as MEDICONNECT_APP');
  }
  if (DB_PASSWORD.includes('"')) {
    throw new Error('DB_PASSWORD must not contain double quotes');
  }

  const connection = await oracledb.getConnection({
    user: 'ADMIN',
    password: DB_ADMIN_PASSWORD,
    connectString: DB_CONNECT_STRING,
  });
  try {
    await connection.execute(`CREATE USER ${DB_USER} IDENTIFIED BY "${DB_PASSWORD}"`);
    await connection.execute(`GRANT CREATE SESSION, CREATE TABLE, CREATE SEQUENCE TO ${DB_USER}`);
    await connection.execute(`ALTER USER ${DB_USER} QUOTA 100M ON DATA`);
    console.log(`User ${DB_USER} created.`);
  } finally {
    await connection.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
