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
    "SELECT id, user_id, title, total_days, items, created_at, updated_at FROM saved_itineraries WHERE user_id = $1 ORDER BY updated_at DESC",
    [userId]
  );
  return result.rows;
}

export async function getAllItineraries() {
  const result = await pool.query(
    `SELECT si.id, si.user_id, si.title, si.total_days, si.items, si.created_at, si.updated_at,
            u.name AS owner_name, u.email AS owner_email
     FROM saved_itineraries si
     JOIN users u ON u.id = si.user_id
     ORDER BY si.updated_at DESC`
  );
  return result.rows;
}

export async function findItineraryById(id) {
  const result = await pool.query(
    "SELECT id, user_id, title, total_days, items, created_at, updated_at FROM saved_itineraries WHERE id = $1",
    [id]
  );
  return result.rows[0] || null;
}

export async function createSavedItinerary(userId, title, totalDays, items) {
  const result = await pool.query(
    `INSERT INTO saved_itineraries (user_id, title, total_days, items)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING id, user_id, title, total_days, items, created_at, updated_at`,
    [userId, title, totalDays, JSON.stringify(items)]
  );
  return result.rows[0];
}

export async function updateSavedItinerary(id, title, totalDays, items) {
  const result = await pool.query(
    `UPDATE saved_itineraries
     SET title = $1, total_days = $2, items = $3::jsonb, updated_at = NOW()
     WHERE id = $4
     RETURNING id, user_id, title, total_days, items, created_at, updated_at`,
    [title, totalDays, JSON.stringify(items), id]
  );
  return result.rows[0] || null;
}

export async function deleteSavedItinerary(id) {
  const result = await pool.query(
    "DELETE FROM saved_itineraries WHERE id = $1 RETURNING id",
    [id]
  );
  return result.rows[0] || null;
}
