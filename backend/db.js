const { Pool } = require("pg");

// ------------------------------------
// NEON POSTGRESQL CONNECTION
// ------------------------------------

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is missing. Check your environment variables."
  );
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,

  ssl: {
    rejectUnauthorized: false,
  },

  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Handle unexpected connection errors
pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL error:", error);
});

// ------------------------------------
// INITIALIZE DATABASE
// ------------------------------------

async function initializeDatabase() {
  try {
    // Create complaints table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS complaints (
        id TEXT PRIMARY KEY,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        language TEXT DEFAULT 'en-IN',
        status TEXT DEFAULT 'Submitted',
        date TEXT NOT NULL,
        location TEXT DEFAULT '',
        latitude DOUBLE PRECISION,
        longitude DOUBLE PRECISION,
        priority TEXT DEFAULT 'Normal',
        department TEXT DEFAULT '',
        recommended_solution TEXT DEFAULT '',
        resolution_note TEXT DEFAULT '',
        resolved_at TEXT
      )
    `);

    // Safely add any missing columns
    const migrations = [
      ["location", "TEXT DEFAULT ''"],
      ["latitude", "DOUBLE PRECISION"],
      ["longitude", "DOUBLE PRECISION"],
      ["priority", "TEXT DEFAULT 'Normal'"],
      ["department", "TEXT DEFAULT ''"],
      ["recommended_solution", "TEXT DEFAULT ''"],
      ["resolution_note", "TEXT DEFAULT ''"],
      ["resolved_at", "TEXT"],
    ];

    for (const [column, definition] of migrations) {
      await pool.query(`
        ALTER TABLE complaints
        ADD COLUMN IF NOT EXISTS ${column} ${definition}
      `);
    }

    console.log("Neon PostgreSQL database connected successfully!");
    console.log("Complaint location columns are ready!");
    console.log("Complaint resolution columns are ready!");

  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

// ------------------------------------
// EXPORT DATABASE
// ------------------------------------

module.exports = {
  pool,
  initializeDatabase,
};