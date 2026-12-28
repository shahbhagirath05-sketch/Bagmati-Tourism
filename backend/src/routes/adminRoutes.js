import { Router } from "express";
import { listUsers, changeUserRole } from "../controllers/adminController.js";

const router = Router();

router.get("/users", listUsers);
router.put("/users/:id/role", changeUserRole);

export default router;
