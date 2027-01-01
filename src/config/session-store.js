const session = require('express-session');
const db = require('./db');

const ONE_HOUR = 60 * 60 * 1000;

async function saveSession(binds) {
  const result = await db.execute('UPDATE sessions SET data = :data, expires_at = :expires WHERE sid = :sid', binds);
  if (result.rowsAffected === 0) {
    await db.execute('INSERT INTO sessions (sid, data, expires_at) VALUES (:sid, :data, :expires)', binds);
  }
}

class OracleSessionStore extends session.Store {
  get(sid, callback) {
    db.queryOne('SELECT data FROM sessions WHERE sid = :sid AND expires_at > :now', { sid, now: Date.now() })
      .then((row) => callback(null, row ? JSON.parse(row.data) : null))
      .catch(callback);
  }

  set(sid, data, callback) {
    const expires = data.cookie.expires ? new Date(data.cookie.expires).getTime() : Date.now() + ONE_HOUR;
    saveSession({ sid, data: JSON.stringify(data), expires })
      .then(() => callback())
      .catch(callback);
  }

  destroy(sid, callback) {
    db.execute('DELETE FROM sessions WHERE sid = :sid', { sid })
      .then(() => db.execute('DELETE FROM sessions WHERE expires_at <= :now', { now: Date.now() }))
      .then(() => callback())
      .catch(callback);
  }
}

module.exports = OracleSessionStore;
