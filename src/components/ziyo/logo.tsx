/** Ziyo = "light": an oil lamp flame inside a rounded square. */
export function ZiyoLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="var(--primary)" />
      <path d="M32 12c6 9 11 14 11 22a11 11 0 0 1-22 0c0-8 5-13 11-22z" fill="var(--flame)" />
      <path d="M32 26c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z" fill="var(--background)" />
      <rect x="18" y="49" width="28" height="4" rx="2" fill="var(--flame)" />
    </svg>
  );
}
