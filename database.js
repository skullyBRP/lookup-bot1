const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db');

db.run(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  info TEXT
)
`);

module.exports = db;