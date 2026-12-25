import pool from "../config/db.js";

const COLUMNS = `
  r.id, r.user_id, u.name AS author_name, u.role AS author_role, u.avatar_path AS author_avatar,
  r.destination_slug, r.destination_name, r.district,
  r.rating, r.title, r.comment, r.photo_path, r.status,
  r.created_at, r.updated_at
`;

export async function createReviewsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS destination_reviews (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      destination_slug VARCHAR(120) NOT NULL,
      destination_name VARCHAR(150) NOT NULL,
      district VARCHAR(60) NOT NULL DEFAULT 'kathmandu',
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title VARCHAR(140) NOT NULL,
      comment TEXT NOT NULL,
      photo_path TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'published'
        CHECK (status IN ('published', 'featured', 'hidden')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function listReviews({ destinationSlug, userId, includeHidden = false } = {}) {
  const conditions = [];
  const params = [];

  if (!includeHidden) {
    conditions.push("r.status <> 'hidden'");
  }
  if (destinationSlug) {
    params.push(destinationSlug);
    conditions.push(`r.destination_slug = $${params.length}`);
  }
  if (userId) {
    params.push(userId);
    conditions.push(`r.user_id = $${params.length}`);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM destination_reviews r
     JOIN users u ON u.id = r.user_id
     ${where}
     ORDER BY CASE WHEN r.status = 'featured' THEN 0 ELSE 1 END, r.created_at DESC`,
    params
  );
  return result.rows;
}

export async function findReviewById(id) {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM destination_reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createReview({
  userId,
  destinationSlug,
  destinationName,
  district,
  rating,
  title,
  comment,
  photoPath,
}) {
  const insertRes = await pool.query(
    `INSERT INTO destination_reviews
       (user_id, destination_slug, destination_name, district, rating, title, comment, photo_path)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id`,
    [
      userId,
      destinationSlug,
      destinationName,
      district,
      rating,
      title,
      comment,
      photoPath || null,
    ]
  );
  return findReviewById(insertRes.rows[0].id);
}

export async function updateReview(
  id,
  { destinationSlug, destinationName, district, rating, title, comment, photoPath, status }
) {
  await pool.query(
    `UPDATE destination_reviews
     SET destination_slug = COALESCE($1, destination_slug),
         destination_name = COALESCE($2, destination_name),
         district = COALESCE($3, district),
         rating = COALESCE($4, rating),
         title = COALESCE($5, title),
         comment = COALESCE($6, comment),
         photo_path = COALESCE($7, photo_path),
         status = COALESCE($8, status),
         updated_at = NOW()
     WHERE id = $9`,
    [
      destinationSlug ?? null,
      destinationName ?? null,
      district ?? null,
      rating ?? null,
      title ?? null,
      comment ?? null,
      photoPath ?? null,
      status ?? null,
      id,
    ]
  );
  return findReviewById(id);
}

export async function deleteReview(id) {
  const result = await pool.query(
    "DELETE FROM destination_reviews WHERE id = $1 RETURNING id, photo_path, title",
    [id]
  );
  return result.rows[0] || null;
}
