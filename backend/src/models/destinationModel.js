import pool from "../config/db.js";
import { DESTINATIONS as SEED_DESTINATIONS } from "../data/bagmatiData.js";

const COLUMNS = `
  id, slug, name, district, district_name AS "districtName",
  category, rating, image, short_desc AS "shortDesc",
  full_desc AS "fullDesc", highlights,
  how_to_get_there AS "howToGetThere", best_time AS "bestTime",
  entry_fee AS "entryFee", duration, location,
  google_map_query AS "googleMapQuery", created_by AS "createdBy",
  created_at, updated_at
`;

export async function createDestinationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS destinations (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(120) UNIQUE NOT NULL,
      name VARCHAR(150) NOT NULL,
      district VARCHAR(60) NOT NULL,
      district_name VARCHAR(80) NOT NULL,
      category VARCHAR(40) NOT NULL
        CHECK (category IN ('heritage', 'trekking', 'wildlife', 'viewpoints', 'adventure')),
      rating NUMERIC(2,1) NOT NULL DEFAULT 4.8,
      image TEXT NOT NULL DEFAULT '',
      short_desc VARCHAR(280) NOT NULL,
      full_desc TEXT NOT NULL DEFAULT '',
      highlights TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
      how_to_get_there TEXT NOT NULL DEFAULT '',
      best_time VARCHAR(120) NOT NULL DEFAULT 'Year-round',
      entry_fee VARCHAR(120) NOT NULL DEFAULT 'Free',
      duration VARCHAR(80) NOT NULL DEFAULT 'Half Day',
      location VARCHAR(150) NOT NULL DEFAULT '',
      google_map_query VARCHAR(200) NOT NULL DEFAULT '',
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function seedDestinationsIfEmpty() {
  const countRes = await pool.query("SELECT COUNT(*)::int AS count FROM destinations");
  if (countRes.rows[0].count > 0) return;

  for (const item of SEED_DESTINATIONS) {
    await pool.query(
      `INSERT INTO destinations
         (slug, name, district, district_name, category, rating, image, short_desc, full_desc,
          highlights, how_to_get_there, best_time, entry_fee, duration, location, google_map_query)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::TEXT[],$11,$12,$13,$14,$15,$16)
       ON CONFLICT (slug) DO NOTHING`,
      [
        item.id,
        item.name,
        item.district,
        item.districtName,
        item.category,
        item.rating || 4.8,
        item.image || "",
        item.shortDesc || "",
        item.fullDesc || item.shortDesc || "",
        Array.isArray(item.highlights) ? item.highlights : [],
        item.howToGetThere || "",
        item.bestTime || "Year-round",
        item.entryFee || "Free",
        item.duration || "Half Day",
        item.location || item.districtName,
        item.googleMapQuery || `${item.name}+Nepal`,
      ]
    );
  }
}

export async function listDestinations({ district, category, search } = {}) {
  const conditions = [];
  const params = [];

  if (district && district !== "all") {
    params.push(district);
    conditions.push(`district = $${params.length}`);
  }
  if (category && category !== "all") {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }
  if (typeof search === "string" && search.trim()) {
    params.push(`%${search.trim()}%`);
    const p = `$${params.length}`;
    conditions.push(
      `(name ILIKE ${p} OR district_name ILIKE ${p} OR short_desc ILIKE ${p})`
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM destinations ${where} ORDER BY id ASC`,
    params
  );
  return result.rows;
}

export async function findDestinationById(id) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM destinations WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createDestination(data, createdBy) {
  const slugBase = data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  const slug = `${slugBase || "destination"}-${Date.now().toString(36)}`;

  const result = await pool.query(
    `INSERT INTO destinations
       (slug, name, district, district_name, category, rating, image, short_desc, full_desc,
        highlights, how_to_get_there, best_time, entry_fee, duration, location, google_map_query, created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::TEXT[],$11,$12,$13,$14,$15,$16,$17)
     RETURNING ${COLUMNS}`,
    [
      slug,
      data.name,
      data.district,
      data.districtName,
      data.category,
      data.rating ?? 4.8,
      data.image ||
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80",
      data.shortDesc,
      data.fullDesc || data.shortDesc,
      data.highlights || [],
      data.howToGetThere || "",
      data.bestTime || "Year-round",
      data.entryFee || "Free",
      data.duration || "Half Day",
      data.location || data.districtName,
      data.googleMapQuery || `${data.name}+Bagmati+Nepal`,
      createdBy,
    ]
  );
  return result.rows[0];
}

export async function updateDestination(id, data) {
  const result = await pool.query(
    `UPDATE destinations
     SET name = $1,
         district = $2,
         district_name = $3,
         category = $4,
         rating = $5,
         image = $6,
         short_desc = $7,
         full_desc = $8,
         highlights = $9::TEXT[],
         how_to_get_there = $10,
         best_time = $11,
         entry_fee = $12,
         duration = $13,
         location = $14,
         google_map_query = $15,
         updated_at = NOW()
     WHERE id = $16
     RETURNING ${COLUMNS}`,
    [
      data.name,
      data.district,
      data.districtName,
      data.category,
      data.rating ?? 4.8,
      data.image,
      data.shortDesc,
      data.fullDesc || data.shortDesc,
      data.highlights || [],
      data.howToGetThere || "",
      data.bestTime || "Year-round",
      data.entryFee || "Free",
      data.duration || "Half Day",
      data.location || data.districtName,
      data.googleMapQuery || `${data.name}+Bagmati+Nepal`,
      id,
    ]
  );
  return result.rows[0] || null;
}

export async function deleteDestination(id) {
  const result = await pool.query(
    "DELETE FROM destinations WHERE id = $1 RETURNING id, name",
    [id]
  );
  return result.rows[0] || null;
}
