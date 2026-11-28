/** The Cronmap mark: a clock face over a week grid. */
export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#111827" />
      <rect x="4" y="15" width="3" height="3" fill="#cdbdf6" />
      <rect x="8.5" y="15" width="3" height="3" fill="#9c7ae8" />
      <rect x="13" y="15" width="3" height="3" fill="#cdbdf6" />
      <rect x="17.5" y="15" width="3" height="3" fill="#6d3fd0" />
      <circle cx="12" cy="8.5" r="4.5" fill="none" stroke="#ffffff" strokeWidth="1.6" />
      <path d="M12 6v2.7l1.8 1" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
