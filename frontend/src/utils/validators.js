const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
}) {
  const errors = {};
  if (typeof name !== "string" || name.trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (typeof email !== "string" || !email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (password.length > 72) {
    errors.password = "Password must be at most 72 characters";
  }
  if (typeof confirmPassword !== "string" || confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (!acceptTerms) {
    errors.acceptTerms = "You must accept the Terms and Conditions";
  }
  return errors;
}
