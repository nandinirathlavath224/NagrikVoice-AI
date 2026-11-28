const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(
  path.join(__dirname, "nagrikvoice.db")
);

db.pragma("journal_mode = WAL");

// Create complaints table
db.exec(`
  CREATE TABLE IF NOT EXISTS complaints (
    id TEXT PRIMARY KEY,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    language TEXT DEFAULT 'en-IN',
    status TEXT DEFAULT 'Submitted',
    date TEXT NOT NULL,
    location TEXT DEFAULT '',
    latitude REAL,
    longitude REAL,
    priority TEXT DEFAULT 'Normal',
    department TEXT DEFAULT '',
    recommended_solution TEXT DEFAULT '',
    resolution_note TEXT DEFAULT '',
    resolved_at TEXT
  )
`);

// Safely migrate existing databases
const columns = db.prepare(
  "PRAGMA table_info(complaints)"
).all();

const existingColumns = columns.map(
  (column) => column.name
);

const migrations = [
  ["location", "TEXT DEFAULT ''"],
  ["latitude", "REAL"],
  ["longitude", "REAL"],
  ["priority", "TEXT DEFAULT 'Normal'"],
  ["department", "TEXT DEFAULT ''"],
  ["recommended_solution", "TEXT DEFAULT ''"],
  ["resolution_note", "TEXT DEFAULT ''"],
  ["resolved_at", "TEXT"],
];

for (const [column, definition] of migrations) {
  if (!existingColumns.includes(column)) {
    db.exec(`
      ALTER TABLE complaints
      ADD COLUMN ${column} ${definition}
    `);
  }
}

console.log("SQLite database connected successfully!");
console.log("Complaint location columns are ready!");
console.log("Complaint resolution columns are ready!");

module.exports = db;