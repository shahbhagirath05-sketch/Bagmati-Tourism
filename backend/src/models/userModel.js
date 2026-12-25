import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'traveler'
        CHECK (role IN ('admin', 'guide', 'traveler')),
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path TEXT"
  );
}

const PUBLIC_COLUMNS = "id, name, email, role, avatar_path, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  return result.rows[0];
}

export async function upsertAdmin(name, email, passwordHash) {
  await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
    [name, email, passwordHash]
  );
}

export async function findAllUsers() {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`
  );
  return result.rows;
}

export async function updateRole(id, role) {
  const result = await pool.query(
    `UPDATE users SET role = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [role, id]
  );
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

export async function createUser(
  name,
  email,
  passwordHash,
  { role = "traveler", avatarPath = null } = {}
) {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role, avatar_path)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, email, passwordHash, role, avatarPath]
  );
  return result.rows[0];
}

export async function deleteUserById(id) {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id]
  );
  return result.rows[0] || null;
}

export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id]
  );
  return result.rows[0];
}
