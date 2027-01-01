const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.fetchAsString = [oracledb.CLOB];

let poolPromise;

function getPool() {
  if (!poolPromise) {
    poolPromise = oracledb
      .createPool({
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        connectString: process.env.DB_CONNECT_STRING,
        poolMin: 1,
        poolMax: 5,
      })
      .catch((error) => {
        poolPromise = undefined;
        throw error;
      });
  }
  return poolPromise;
}

async function execute(sql, binds = {}) {
  const pool = await getPool();
  const connection = await pool.getConnection();
  try {
    return await connection.execute(sql, binds, { autoCommit: true });
  } finally {
    await connection.close();
  }
}

// Column names are returned in lower case
async function query(sql, binds) {
  const result = await execute(sql, binds);
  return result.rows.map((row) =>
    Object.fromEntries(Object.entries(row).map(([key, value]) => [key.toLowerCase(), value]))
  );
}

async function queryOne(sql, binds) {
  const rows = await query(sql, binds);
  return rows[0] || null;
}

module.exports = { execute, query, queryOne };
