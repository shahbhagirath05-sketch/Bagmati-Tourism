export default function Logo({ className = "h-8 w-8" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="64" height="64" rx="16" fill="#e11d48" />
      <circle cx="44" cy="18" r="5.5" fill="#fde68a" />
      <path d="M10 47 L26 21 L36 37 L43 27 L54 47 Z" fill="#ffffff" />
      <path
        d="M26 21 L21 29 L26 26.5 L31 29 Z"
        fill="#fecdd3"
        opacity="0.7"
      />
      <path
        d="M10 47 L54 47"
        stroke="#ffe4e6"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
