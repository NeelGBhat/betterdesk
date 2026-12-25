/** The green check. It appears only after a person approves. */
export function InkCheck({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`ink-check ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength={1} d="M8 26.5c4 3 7 6.5 9.5 11C22 27 29.5 16.5 41 9" />
    </svg>
  );
}
