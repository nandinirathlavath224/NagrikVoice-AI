const Database = require("better-sqlite3");
const { Pool } = require("pg");
const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "../.env.local"),
});

const sqlite = new Database(
  path.join(__dirname, "nagrikvoice.db"),
  { readonly: true }
);

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function migrateDatabase() {
  const client = await pool.connect();

  try {
    console.log("Starting SQLite to Neon migration...");

    const complaints = sqlite.prepare(`
      SELECT *
      FROM complaints
    `).all();

    console.log(
      `Found ${complaints.length} complaints in SQLite.`
    );

    await client.query("BEGIN");

    await client.query(`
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

    const existing = await client.query(`
      SELECT COUNT(*) AS total
      FROM complaints
    `);

    if (Number(existing.rows[0].total) > 0) {
      throw new Error(
        "Neon already contains complaints. Migration stopped to prevent overwriting data."
      );
    }

    const insertQuery = `
      INSERT INTO complaints (
        id,
        description,
        category,
        language,
        status,
        date,
        location,
        latitude,
        longitude,
        priority,
        department,
        recommended_solution,
        resolution_note,
        resolved_at
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13, $14
      )
    `;

    for (const complaint of complaints) {
      await client.query(insertQuery, [
        complaint.id,
        complaint.description,
        complaint.category,
        complaint.language,
        complaint.status,
        complaint.date,
        complaint.location,
        complaint.latitude,
        complaint.longitude,
        complaint.priority,
        complaint.department,
        complaint.recommended_solution,
        complaint.resolution_note,
        complaint.resolved_at,
      ]);

      console.log(
        `Migrated complaint: ${complaint.id}`
      );
    }

    const verification = await client.query(`
      SELECT COUNT(*) AS total
      FROM complaints
    `);

    const migratedCount = Number(
      verification.rows[0].total
    );

    if (migratedCount !== complaints.length) {
      throw new Error(
        `Count mismatch: SQLite=${complaints.length}, Neon=${migratedCount}`
      );
    }

    await client.query("COMMIT");

    console.log("--------------------------------");
    console.log("Migration completed successfully!");
    console.log("SQLite complaints:", complaints.length);
    console.log("Neon complaints:", migratedCount);
    console.log("--------------------------------");

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Migration failed:", error.message);

    process.exitCode = 1;

  } finally {
    client.release();
    sqlite.close();
    await pool.end();
  }
}

migrateDatabase();