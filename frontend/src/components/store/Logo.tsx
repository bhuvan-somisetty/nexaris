/** Nexaris mark (shopping-bag tile) + wordmark. */
export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const text = tone === 'light' ? '#ffffff' : '#0f1111';
  return (
    <svg viewBox="0 0 132 30" className="h-7 w-auto" role="img" aria-label="Nexaris">
      <rect x="0" y="2" width="26" height="26" rx="7" fill="#ffa41c" />
      <path d="M7.5 11.5h11l-1 11.5h-9z" fill="#111a2c" />
      <path d="M10.2 11.5V10a2.8 2.8 0 0 1 5.6 0v1.5" stroke="#111a2c" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <text x="33" y="21.5" fill={text} fontFamily="var(--font-geist-sans), Arial, sans-serif" fontSize="21" fontWeight="700" letterSpacing="-0.4">
        nexaris
      </text>
    </svg>
  );
}
