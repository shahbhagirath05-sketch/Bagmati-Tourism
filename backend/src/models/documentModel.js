import pool from "../config/db.js";

const COLUMNS = `
  d.id, d.user_id, u.name AS owner_name, u.email AS owner_email, u.role AS owner_role,
  d.title, d.doc_type, d.district, d.notes, d.file_path, d.original_name,
  d.mime_type, d.file_size, d.is_official, d.status, d.admin_note,
  d.reviewed_by, d.created_at, d.updated_at
`;

export async function createDocumentsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS travel_documents (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title VARCHAR(150) NOT NULL,
      doc_type VARCHAR(60) NOT NULL DEFAULT 'permit',
      district VARCHAR(60) NOT NULL DEFAULT 'all',
      notes TEXT NOT NULL DEFAULT '',
      file_path TEXT NOT NULL,
      original_name VARCHAR(255) NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      is_official BOOLEAN NOT NULL DEFAULT FALSE,
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'verified', 'rejected')),
      admin_note TEXT NOT NULL DEFAULT '',
      reviewed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
}

export async function listDocumentsForUser(userId) {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM travel_documents d
     JOIN users u ON u.id = d.user_id
     WHERE d.user_id = $1 OR d.is_official = TRUE
     ORDER BY d.is_official DESC, d.created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function listAllDocuments() {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM travel_documents d
     JOIN users u ON u.id = d.user_id
     ORDER BY d.created_at DESC`
  );
  return result.rows;
}

export async function findDocumentById(id) {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM travel_documents d
     JOIN users u ON u.id = d.user_id
     WHERE d.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function createDocument({
  userId,
  title,
  docType,
  district,
  notes,
  filePath,
  originalName,
  mimeType,
  fileSize,
  isOfficial = false,
  status = "pending",
}) {
  const insertRes = await pool.query(
    `INSERT INTO travel_documents
       (user_id, title, doc_type, district, notes, file_path, original_name, mime_type, file_size, is_official, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING id`,
    [
      userId,
      title,
      docType,
      district,
      notes,
      filePath,
      originalName,
      mimeType,
      fileSize,
      isOfficial,
      status,
    ]
  );
  return findDocumentById(insertRes.rows[0].id);
}

export async function updateDocument(
  id,
  {
    title,
    docType,
    district,
    notes,
    filePath,
    originalName,
    mimeType,
    fileSize,
    isOfficial,
    status,
    adminNote,
    reviewedBy,
  }
) {
  await pool.query(
    `UPDATE travel_documents
     SET title = COALESCE($1, title),
         doc_type = COALESCE($2, doc_type),
         district = COALESCE($3, district),
         notes = COALESCE($4, notes),
         file_path = COALESCE($5, file_path),
         original_name = COALESCE($6, original_name),
         mime_type = COALESCE($7, mime_type),
         file_size = COALESCE($8, file_size),
         is_official = COALESCE($9, is_official),
         status = COALESCE($10, status),
         admin_note = COALESCE($11, admin_note),
         reviewed_by = COALESCE($12, reviewed_by),
         updated_at = NOW()
     WHERE id = $13`,
    [
      title ?? null,
      docType ?? null,
      district ?? null,
      notes ?? null,
      filePath ?? null,
      originalName ?? null,
      mimeType ?? null,
      fileSize ?? null,
      typeof isOfficial === "boolean" ? isOfficial : null,
      status ?? null,
      adminNote ?? null,
      reviewedBy ?? null,
      id,
    ]
  );
  return findDocumentById(id);
}

export async function deleteDocument(id) {
  const result = await pool.query(
    "DELETE FROM travel_documents WHERE id = $1 RETURNING id, file_path, title",
    [id]
  );
  return result.rows[0] || null;
}
