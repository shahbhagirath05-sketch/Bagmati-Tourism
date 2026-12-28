import { AppError } from "../utils/AppError.js";
import { findAllUsers, updateRole } from "../models/userModel.js";

const VALID_ROLES = ["admin", "guide", "traveler"];

export async function listUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}

export async function changeUserRole(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user ID", 400);
  }

  const { role } = req.body ?? {};
  if (!VALID_ROLES.includes(role)) {
    throw new AppError(
      `Role must be one of: ${VALID_ROLES.join(", ")}`,
      400
    );
  }

  if (id === req.user.id && role !== "admin") {
    throw new AppError("You cannot remove your own admin role", 400);
  }

  const updated = await updateRole(id, role);
  if (!updated) {
    throw new AppError("User not found", 404);
  }

  res.json({ message: "User role updated", user: updated });
}
