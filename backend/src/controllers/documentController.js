import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import {
  listDocumentsForUser,
  listAllDocuments,
  findDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
} from "../models/documentModel.js";

const VALID_TYPES = ["permit", "passport", "guide-license", "brochure", "insurance"];
const VALID_STATUSES = ["pending", "verified", "rejected"];

export async function getDocuments(req, res) {
  const scopeAll = req.user.role === "admin" && req.query.scope === "all";
  const documents = scopeAll
    ? await listAllDocuments()
    : await listDocumentsForUser(req.user.id);
  res.json({ documents });
}

export async function addDocument(req, res) {
  const uploadedRelative = req.file ? `documents/${req.file.filename}` : "";
  try {
    if (!uploadedRelative) {
      throw new AppError("Upload a PDF, JPG, PNG, or WebP document file", 400);
    }

    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    if (title.length < 3 || title.length > 150) {
      throw new AppError("Document title must be 3 to 150 characters", 400);
    }

    const rawType = typeof req.body?.docType === "string" ? req.body.docType.trim() : "permit";
    const docType = VALID_TYPES.includes(rawType) ? rawType : "permit";
    const district =
      typeof req.body?.district === "string" && req.body.district.trim()
        ? req.body.district.trim()
        : "all";
    const notes = typeof req.body?.notes === "string" ? req.body.notes.trim().slice(0, 500) : "";

    const isAdmin = req.user.role === "admin";
    const isOfficial =
      isAdmin && (req.body?.isOfficial === true || req.body?.isOfficial === "true");
    const status = isOfficial ? "verified" : "pending";

    const document = await createDocument({
      userId: req.user.id,
      title,
      docType,
      district,
      notes,
      filePath: uploadedRelative,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      isOfficial,
      status,
    });

    res.status(201).json({ message: "Document uploaded", document });
  } catch (err) {
    if (uploadedRelative) await removeUpload(uploadedRelative);
    throw err;
  }
}

export async function editDocument(req, res) {
  const uploadedRelative = req.file ? `documents/${req.file.filename}` : "";
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      throw new AppError("Invalid document ID", 400);
    }

    const existing = await findDocumentById(id);
    if (!existing) {
      throw new AppError("Document not found", 404);
    }

    const isAdmin = req.user.role === "admin";
    if (existing.user_id !== req.user.id && !isAdmin) {
      throw new AppError("Not authorized to edit this document", 403);
    }

    const title =
      typeof req.body?.title === "string" ? req.body.title.trim() : existing.title;
    if (title.length < 3 || title.length > 150) {
      throw new AppError("Document title must be 3 to 150 characters", 400);
    }

    const rawType = typeof req.body?.docType === "string" ? req.body.docType.trim() : existing.doc_type;
    const docType = VALID_TYPES.includes(rawType) ? rawType : existing.doc_type;
    const district =
      typeof req.body?.district === "string" && req.body.district.trim()
        ? req.body.district.trim()
        : existing.district;
    const notes =
      typeof req.body?.notes === "string"
        ? req.body.notes.trim().slice(0, 500)
        : existing.notes;

    let nextStatus = existing.status;
    let adminNote = existing.admin_note;
    let reviewedBy = existing.reviewed_by;
    let isOfficial = existing.is_official;

    if (isAdmin) {
      if (typeof req.body?.status === "string" && VALID_STATUSES.includes(req.body.status)) {
        nextStatus = req.body.status;
        reviewedBy = req.user.id;
      }
      if (typeof req.body?.adminNote === "string") {
        adminNote = req.body.adminNote.trim().slice(0, 400);
      }
      if (req.body?.isOfficial !== undefined) {
        isOfficial = req.body.isOfficial === true || req.body.isOfficial === "true";
      }
    } else if (uploadedRelative) {
      nextStatus = "pending";
    }

    const document = await updateDocument(id, {
      title,
      docType,
      district,
      notes,
      filePath: uploadedRelative || null,
      originalName: req.file ? req.file.originalname : null,
      mimeType: req.file ? req.file.mimetype : null,
      fileSize: req.file ? req.file.size : null,
      isOfficial,
      status: nextStatus,
      adminNote,
      reviewedBy,
    });

    if (uploadedRelative && existing.file_path && existing.file_path !== uploadedRelative) {
      await removeUpload(existing.file_path);
    }

    res.json({ message: "Document updated", document });
  } catch (err) {
    if (uploadedRelative) await removeUpload(uploadedRelative);
    throw err;
  }
}

export async function removeDocument(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid document ID", 400);
  }
  const existing = await findDocumentById(id);
  if (!existing) {
    throw new AppError("Document not found", 404);
  }
  if (existing.user_id !== req.user.id && req.user.role !== "admin") {
    throw new AppError("Not authorized to delete this document", 403);
  }
  const deleted = await deleteDocument(id);
  if (deleted?.file_path) {
    await removeUpload(deleted.file_path);
  }
  res.json({ message: "Document deleted", document: deleted });
}
