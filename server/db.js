import Database from 'better-sqlite3';
const db = new Database('dev.db');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS intakes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    description TEXT NOT NULL,
    urgency INTEGER NOT NULL,
    category TEXT NOT NULL,
    status TEXT DEFAULT 'new',
    internal_notes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

export default db;
