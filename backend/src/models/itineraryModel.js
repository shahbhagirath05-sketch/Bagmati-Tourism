import pool from "../config/db.js";

export async function createItinerariesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS saved_itineraries (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(150) NOT NULL,
      total_days INTEGER NOT NULL DEFAULT 3,
      items JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function getUserItineraries(userId) {
  const result = await pool.query(
    "SELECT id, title, total_days, items, created_at, updated_at FROM saved_itineraries WHERE user_id = $1 ORDER BY updated_at DESC",
    [userId]
  );
  return result.rows;
}

export async function createSavedItinerary(userId, title, totalDays, items) {
  const result = await pool.query(
    `INSERT INTO saved_itineraries (user_id, title, total_days, items)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING id, title, total_days, items, created_at, updated_at`,
    [userId, title, totalDays, JSON.stringify(items)]
  );
  return result.rows[0];
}

export async function deleteSavedItinerary(id, userId) {
  const result = await pool.query(
    "DELETE FROM saved_itineraries WHERE id = $1 AND user_id = $2 RETURNING id",
    [id, userId]
  );
  return result.rows[0];
}
