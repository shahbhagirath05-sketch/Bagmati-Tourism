import { Router } from "express";
import { uploadDocument } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import {
  getDocuments,
  addDocument,
  editDocument,
  removeDocument,
} from "../controllers/documentController.js";

const router = Router();

router.get("/", getDocuments);
router.post("/", uploadDocument, checkFileSignature, addDocument);
router.put("/:id", uploadDocument, checkFileSignature, editDocument);
router.delete("/:id", removeDocument);

export default router;
