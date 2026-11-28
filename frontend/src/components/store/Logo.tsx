/**
 * Nexaris mark: a hairline ring holding a serif "N" with a vermillion point,
 * beside a high-contrast serif wordmark.
 */
export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const ink = tone === 'light' ? 'text-porcelain' : 'text-ink';
  return (
    <span className={`inline-flex items-center gap-2.5 ${ink}`} aria-label="Nexaris">
      <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden>
        <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1" />
        <circle cx="20" cy="20" r="15.5" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.75" />
        <text
          x="20"
          y="27.2"
          textAnchor="middle"
          fill="currentColor"
          fontFamily="var(--font-fraunces), Georgia, serif"
          fontSize="21"
          fontWeight="500"
          fontStyle="italic"
        >
          N
        </text>
        <circle cx="31.2" cy="9.6" r="2.4" fill="#ff493d" />
      </svg>
      <span aria-hidden className="font-display text-[1.6rem] leading-none font-medium tracking-[-0.01em]">
        Nexaris
      </span>
    </span>
  );
}
