import { useEffect, useState } from "react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { removeAvatar, uploadAvatar } from "../../api/profile";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024;

export default function AvatarUploader() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [inputKey, setInputKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function clearFile() {
    setFile(null);
    setPreview("");
  }

  function handleChoose(e) {
    const chosen = e.target.files[0];
    setError("");
    setNotice("");
    if (!chosen) {
      clearFile();
      return;
    }
    if (!ALLOWED_TYPES.includes(chosen.type)) {
      clearFile();
      setError("Choose a JPG, PNG or WebP image");
      return;
    }
    if (chosen.size > MAX_SIZE) {
      clearFile();
      setError("The image must be smaller than 2 MB");
      return;
    }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  async function handleUpload() {
    if (!file) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const form = new FormData();
      form.append("avatar", file);
      const data = await uploadAvatar(form);
      updateUser(data.user);
      clearFile();
      setInputKey((k) => k + 1);
      setNotice("Profile picture updated");
      toast("Profile picture updated");
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const data = await removeAvatar();
      updateUser(data.user);
      setNotice("Profile picture removed");
      toast("Profile picture removed", "info");
    } catch (err) {
      setError(err.message);
      toast(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-[#faf7f2] px-3 py-2 text-xs">
        <span className="font-semibold text-stone-700">
          {isAdmin
            ? "Administrator policy: Profile picture is optional"
            : "User policy: Profile picture is mandatory (replace with a new photo anytime)"}
        </span>
      </div>
      <Alert type="success">{notice}</Alert>
      <Alert>{error}</Alert>
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        {preview ? (
          <img
            src={preview}
            alt="Preview of the chosen picture"
            className="h-28 w-28 shrink-0 rounded-full object-cover ring-2 ring-brand-600"
          />
        ) : (
          <Avatar user={user} size="lg" />
        )}
        <input
          key={inputKey}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChoose}
          aria-label="Choose a profile picture"
          className="w-full text-sm text-slate-600 file:mr-4 file:min-h-11 file:rounded-lg file:border-0 file:bg-brand-600 file:px-4 file:font-semibold file:text-white hover:file:bg-brand-700"
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={handleUpload} disabled={!file || busy}>
          {busy ? "Working..." : "Upload picture"}
        </Button>
        {isAdmin && user.avatar_path && (
          <Button variant="outline" onClick={handleRemove} disabled={busy}>
            Remove picture
          </Button>
        )}
      </div>
    </div>
  );
}
