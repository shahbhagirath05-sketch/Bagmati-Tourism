import pool from "../config/db.js";

export async function createGuideTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS guide_profiles (
      id SERIAL PRIMARY KEY,
      user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(150) NOT NULL DEFAULT '',
      district VARCHAR(100) NOT NULL DEFAULT 'Kathmandu',
      bio TEXT NOT NULL DEFAULT '',
      languages TEXT[] NOT NULL DEFAULT ARRAY['English', 'Nepali']::TEXT[],
      price_per_day INTEGER NOT NULL DEFAULT 50 CHECK (price_per_day >= 0),
      available BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS guide_bookings (
      id SERIAL PRIMARY KEY,
      traveler_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      guide_ref_id VARCHAR(100) NOT NULL,
      guide_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      guide_name VARCHAR(150) NOT NULL,
      start_date DATE NOT NULL,
      days INTEGER NOT NULL CHECK (days >= 1 AND days <= 30),
      notes TEXT NOT NULL DEFAULT '',
      price_per_day INTEGER NOT NULL DEFAULT 0,
      total_cost INTEGER NOT NULL DEFAULT 0,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'confirmed', 'declined', 'cancelled')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function getGuideProfileByUserId(userId) {
  const result = await pool.query(
    `SELECT gp.id, gp.user_id, gp.title, gp.district, gp.bio, gp.languages,
            gp.price_per_day, gp.available, gp.created_at, gp.updated_at,
            u.name, u.email, u.avatar_path
     FROM guide_profiles gp
     JOIN users u ON u.id = gp.user_id
     WHERE gp.user_id = $1`,
    [userId]
  );
  return result.rows[0] || null;
}

export async function upsertGuideProfile(
  userId,
  { title, district, bio, languages, pricePerDay, available }
) {
  await pool.query(
    `INSERT INTO guide_profiles
       (user_id, title, district, bio, languages, price_per_day, available, updated_at)
     VALUES ($1, $2, $3, $4, $5::TEXT[], $6, $7, NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       title = EXCLUDED.title,
       district = EXCLUDED.district,
       bio = EXCLUDED.bio,
       languages = EXCLUDED.languages,
       price_per_day = EXCLUDED.price_per_day,
       available = EXCLUDED.available,
       updated_at = NOW()`,
    [userId, title, district, bio, languages, pricePerDay, available]
  );
  return getGuideProfileByUserId(userId);
}

export async function listPublishedGuides() {
  const result = await pool.query(
    `SELECT gp.user_id, gp.title, gp.district, gp.bio, gp.languages,
            gp.price_per_day, u.name, u.avatar_path
     FROM guide_profiles gp
     JOIN users u ON u.id = gp.user_id
     WHERE gp.available = TRUE AND u.role = 'guide'
     ORDER BY gp.updated_at DESC`
  );
  return result.rows;
}

export async function createGuideBooking({
  travelerId,
  guideRefId,
  guideUserId,
  guideName,
  startDate,
  days,
  notes,
  pricePerDay,
  totalCost,
}) {
  const result = await pool.query(
    `INSERT INTO guide_bookings
       (traveler_id, guide_ref_id, guide_user_id, guide_name, start_date, days, notes, price_per_day, total_cost)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, traveler_id, guide_ref_id, guide_user_id, guide_name,
               start_date, days, notes, price_per_day, total_cost, status,
               created_at, updated_at`,
    [
      travelerId,
      guideRefId,
      guideUserId,
      guideName,
      startDate,
      days,
      notes,
      pricePerDay,
      totalCost,
    ]
  );
  return result.rows[0];
}

export async function getTravelerBookings(travelerId) {
  const result = await pool.query(
    `SELECT id, traveler_id, guide_ref_id, guide_user_id, guide_name,
            start_date, days, notes, price_per_day, total_cost, status,
            created_at, updated_at
     FROM guide_bookings
     WHERE traveler_id = $1
     ORDER BY created_at DESC`,
    [travelerId]
  );
  return result.rows;
}

export async function getGuideBookings(guideUserId) {
  const result = await pool.query(
    `SELECT gb.id, gb.traveler_id, gb.guide_ref_id, gb.guide_user_id, gb.guide_name,
            gb.start_date, gb.days, gb.notes, gb.price_per_day, gb.total_cost,
            gb.status, gb.created_at, gb.updated_at,
            u.name AS traveler_name, u.email AS traveler_email, u.avatar_path AS traveler_avatar
     FROM guide_bookings gb
     JOIN users u ON u.id = gb.traveler_id
     WHERE gb.guide_user_id = $1
     ORDER BY gb.created_at DESC`,
    [guideUserId]
  );
  return result.rows;
}

export async function getAllGuideBookings() {
  const result = await pool.query(
    `SELECT gb.id, gb.traveler_id, gb.guide_ref_id, gb.guide_user_id, gb.guide_name,
            gb.start_date, gb.days, gb.notes, gb.price_per_day, gb.total_cost,
            gb.status, gb.created_at, gb.updated_at,
            u.name AS traveler_name, u.email AS traveler_email, u.avatar_path AS traveler_avatar
     FROM guide_bookings gb
     JOIN users u ON u.id = gb.traveler_id
     ORDER BY gb.created_at DESC`
  );
  return result.rows;
}

export async function getBookingById(id) {
  const result = await pool.query(
    `SELECT id, traveler_id, guide_ref_id, guide_user_id, guide_name,
            start_date, days, notes, price_per_day, total_cost, status,
            created_at, updated_at
     FROM guide_bookings
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function updateBookingStatus(id, status) {
  const result = await pool.query(
    `UPDATE guide_bookings
     SET status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id, traveler_id, guide_ref_id, guide_user_id, guide_name,
               start_date, days, notes, price_per_day, total_cost, status,
               created_at, updated_at`,
    [status, id]
  );
  return result.rows[0] || null;
}
