const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_DISTRICTS = [
  "kathmandu",
  "lalitpur",
  "bhaktapur",
  "rasuwa",
  "chitwan",
  "dolakha",
  "kavre",
  "sindhupalchok",
  "nuwakot",
  "makwanpur",
  "dhading",
  "sindhuli",
  "ramechhap",
];
const VALID_CATEGORIES = [
  "heritage",
  "trekking",
  "wildlife",
  "viewpoints",
  "adventure",
];

export function validateRegister(body) {
  const { name, email, password } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return "Name, email and password are required";
  }
  const cleanName = name.trim();
  const cleanEmail = email.trim();
  if (cleanName.length < 2 || cleanName.length > 100) {
    return "Name must be between 2 and 100 characters";
  }
  if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 255) {
    return "Email is not valid";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one letter and one number";
  }
  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Enter a valid email address";
  }
  return null;
}

export function validateForgot(body) {
  const { email } = body ?? {};
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "Enter a valid email address";
  }
  return null;
}

export function validateReset(body) {
  const { token, password } = body ?? {};
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) {
    return "Reset link is invalid or has expired";
  }
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one letter and one number";
  }
  return null;
}

export function validateDestination(body) {
  const { name, district, category, shortDesc, rating } = body ?? {};
  if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 150) {
    return "Destination name must be between 3 and 150 characters";
  }
  if (typeof district !== "string" || !VALID_DISTRICTS.includes(district.trim())) {
    return "Select a valid Bagmati Pradesh district";
  }
  if (typeof category !== "string" || !VALID_CATEGORIES.includes(category.trim())) {
    return "Select a valid destination category";
  }
  if (
    typeof shortDesc !== "string" ||
    shortDesc.trim().length < 10 ||
    shortDesc.trim().length > 280
  ) {
    return "Short description must be between 10 and 280 characters";
  }
  if (rating !== undefined && rating !== "") {
    const r = Number(rating);
    if (!Number.isFinite(r) || r < 1 || r > 5) {
      return "Rating must be between 1.0 and 5.0";
    }
  }
  return null;
}
