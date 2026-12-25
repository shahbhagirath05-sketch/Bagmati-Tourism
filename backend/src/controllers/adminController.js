import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister } from "../utils/validator.js";
import { removeUpload } from "../utils/files.js";
import {
  findAllUsers,
  findByEmail,
  createUser,
  updateRole,
  deleteUserById,
} from "../models/userModel.js";

const VALID_ROLES = ["admin", "guide", "traveler"];

export async function listUsers(req, res) {
  const users = await findAllUsers();
  res.json({ users });
}

export async function createUserByAdmin(req, res) {
  const uploadedPath = req.file ? `avatars/${req.file.filename}` : null;

  try {
    const error = validateRegister(req.body);
    if (error) {
      throw new AppError(error, 400);
    }

    const role = VALID_ROLES.includes(req.body?.role)
      ? req.body.role
      : "traveler";

    if (role !== "admin" && !uploadedPath) {
      throw new AppError(
        "Profile picture is required for traveler and guide accounts (optional only for admin)",
        400
      );
    }

    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const existing = await findByEmail(email);
    if (existing) {
      throw new AppError("Email already registered", 409);
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await createUser(name, email, passwordHash, {
      role,
      avatarPath: uploadedPath,
    });

    res.status(201).json({ message: "User created", user });
  } catch (err) {
    if (uploadedPath) {
      await removeUpload(uploadedPath);
    }
    throw err;
  }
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

export async function removeUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    throw new AppError("Invalid user ID", 400);
  }
  if (id === req.user.id) {
    throw new AppError("You cannot delete your own admin account", 400);
  }

  const deleted = await deleteUserById(id);
  if (!deleted) {
    throw new AppError("User not found", 404);
  }
  if (deleted.avatar_path) {
    await removeUpload(deleted.avatar_path);
  }

  res.json({ message: "User deleted", user: deleted });
}
