export function PlatformIcon({ slug, size = 25 }: { slug: string; size?: number }) {
  if (slug === "meta-ads") return <svg viewBox="0 0 32 28" width={size} height={size} aria-hidden="true">
    <path d="M3.3 18.3c0 2.2.5 3.9 1.2 4.9.6.9 1.4 1.3 2.3 1.3 1.2 0 2.1-.3 4-2.9 1.5-2.2 3.3-5.5 4.5-7.3l2-3.2c1.3-2 3-4.2 5.6-4.2 4.3 0 6.1 6.2 6.1 11.1 0 2.1-.3 4-1 5.2-.5.8-1.3 1.3-2.3 1.3-1 0-1.9-.4-3-1.7-1.6-1.8-3.4-5.4-4.9-8-2-3.6-4.7-7.9-8.1-7.9C5.6 6.9 3.3 13 3.3 18.3Z" transform="translate(0 -1)" fill="none" stroke="#0866ff" strokeWidth="3.4" strokeLinejoin="round" />
  </svg>;
  if (slug === "google-ads") return <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    <path d="M17.4 3.3a5.9 5.9 0 0 0-8 2.2L2.5 17.4l10.2 5.9L19.6 11a5.7 5.7 0 0 0-2.2-7.7" fill="#F9AB00" />
    <path d="M14.3 3.3a5.9 5.9 0 0 1 8 2.2l8 13.9a5.9 5.9 0 0 1-10.2 5.9l-8-13.9a5.9 5.9 0 0 1 2.2-8.1" fill="#4285F4" />
    <circle cx="7.5" cy="22.4" r="5.9" fill="#34A853" />
  </svg>;
  if (slug === "tiktok-ads") return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path fill="#111" d="M15.1 2h3.3c.2 1.9 1.3 3.3 3.6 3.5v3.3a7.2 7.2 0 0 1-3.6-1v7.5a6.6 6.6 0 1 1-6.6-6.6h1v3.4a3.2 3.2 0 1 0 2.3 3.1V2Z" />
  </svg>;
  return null;
}
