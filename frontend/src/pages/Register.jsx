import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import Button from "../components/ui/Button";
import Alert from "../components/ui/Alert";
import { validateAvatarFile, validateRegister } from "../utils/validators";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setMessage("");
  }

  function handleAvatarChange(event) {
    const chosen = event.target.files?.[0] || null;
    const avatarError = validateAvatarFile(chosen, true);
    if (avatarError) {
      setAvatarFile(null);
      setAvatarPreview("");
      setErrors((prev) => ({ ...prev, avatar: avatarError }));
      return;
    }
    setAvatarFile(chosen);
    setAvatarPreview(URL.createObjectURL(chosen));
    setErrors((prev) => ({ ...prev, avatar: "" }));
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateRegister({
      ...form,
      avatarFile,
      requireAvatar: true,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setMessage("");
    try {
      const payload = new FormData();
      payload.append("name", form.name.trim());
      payload.append("email", form.email.trim());
      payload.append("password", form.password);
      payload.append("avatar", avatarFile);

      await register(payload);
      toast("Account created with profile picture! Please log in.");
      navigate("/login", {
        state: { message: "Account created. Please log in." },
      });
    } catch (error) {
      setMessage(error.message || "Unable to connect to the server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Create your traveler account"
      subtitle="Upload a mandatory profile photo to join Visit Nepal Bagmati"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {message && <Alert>{message}</Alert>}

        {/* Mandatory Profile Picture Picker */}
        <div className="rounded-xl border border-stone-200 bg-[#faf7f2] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="register-avatar"
              className="text-sm font-semibold text-stone-900"
            >
              Profile Picture{" "}
              <span className="font-mono text-xs font-semibold text-brand-700">
                (Mandatory for users)
              </span>
            </label>
            <span className="text-xs text-stone-500">JPG, PNG, WebP · Max 2 MB</span>
          </div>
          <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Selected traveler profile preview"
                className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-brand-600"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-dashed border-stone-400 bg-white text-xs font-semibold text-stone-500">
                Photo
              </div>
            )}
            <input
              id="register-avatar"
              name="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="w-full text-sm text-stone-700 file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-lg file:border-0 file:bg-stone-900 file:px-4 file:text-xs file:font-semibold file:text-white hover:file:bg-stone-800"
            />
          </div>
          {errors.avatar && (
            <p className="mt-2 text-sm text-red-600">{errors.avatar}</p>
          )}
        </div>

        <Input
          id="name"
          name="name"
          label="Full name"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="flex items-start gap-2 text-sm text-stone-600">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={form.acceptTerms}
              onChange={handleChange}
              className="mt-1 h-4 w-4 accent-brand-600"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="font-semibold text-brand-700 underline">
                Terms and Conditions
              </Link>
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="text-sm text-red-600">{errors.acceptTerms}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
