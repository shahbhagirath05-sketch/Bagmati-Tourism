export function uploadUrl(path) {
  const base = import.meta.env.VITE_UPLOADS_URL || "/uploads";
  return `${base}/${path}`;
}
