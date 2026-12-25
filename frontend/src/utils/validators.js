const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AVATAR_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

export function validateAvatarFile(file, required = true) {
  if (!file) {
    return required ? "Profile picture is required (JPG, PNG, or WebP)" : "";
  }
  if (!AVATAR_MIME_TYPES.includes(file.type)) {
    return "Profile picture must be a JPG, PNG, or WebP image";
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return "Profile picture must be smaller than 2 MB";
  }
  return "";
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (typeof password !== "string" || !password) {
    errors.password = "Password is required";
  }
  return errors;
}

export function validateRegister({
  name,
  email,
  password,
  confirmPassword,
  acceptTerms,
  avatarFile,
  requireAvatar = true,
}) {
  const errors = {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim() : "";

  if (cleanName.length < 2) {
    errors.name = "Name must be at least 2 characters";
  } else if (cleanName.length > 100) {
    errors.name = "Name must be at most 100 characters";
  }

  if (!cleanEmail) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 255) {
    errors.email = "Enter a valid email address";
  }

  if (typeof password !== "string" || password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password must include at least one letter and one number";
  }

  if (typeof confirmPassword !== "string" || confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }

  const avatarError = validateAvatarFile(avatarFile, requireAvatar);
  if (avatarError) {
    errors.avatar = avatarError;
  }

  if (!acceptTerms) {
    errors.acceptTerms = "You must accept the Terms and Conditions";
  }
  return errors;
}

export function validateForgot({ email }) {
  const errors = {};
  if (typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}

export function validateReset({ password, confirmPassword }) {
  const errors = {};
  if (typeof password !== "string" || password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password must include at least one letter and one number";
  }
  if (typeof confirmPassword !== "string" || confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}

export function validateDestinationForm({
  name,
  district,
  category,
  shortDesc,
  rating,
}) {
  const errors = {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanDesc = typeof shortDesc === "string" ? shortDesc.trim() : "";

  if (cleanName.length < 3 || cleanName.length > 150) {
    errors.name = "Destination name must be 3 to 150 characters";
  }
  if (!district) {
    errors.district = "Select a Bagmati district";
  }
  if (!category) {
    errors.category = "Select a category";
  }
  if (cleanDesc.length < 10 || cleanDesc.length > 280) {
    errors.shortDesc = "Short description must be 10 to 280 characters";
  }
  if (rating !== "" && rating !== undefined) {
    const r = Number(rating);
    if (!Number.isFinite(r) || r < 1 || r > 5) {
      errors.rating = "Rating must be between 1.0 and 5.0";
    }
  }
  return errors;
}
