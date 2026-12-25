import { Router } from "express";
import {
  listUsers,
  createUserByAdmin,
  changeUserRole,
  removeUser,
} from "../controllers/adminController.js";
import { uploadAvatar } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

router.get("/users", listUsers);
router.post("/users", uploadAvatar, checkFileSignature, createUserByAdmin);
router.put("/users/:id/role", changeUserRole);
router.delete("/users/:id", removeUser);

export default router;
