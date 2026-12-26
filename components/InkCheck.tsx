/** The green check. It appears only after a person approves: a short stroke down, then the long one up. */
export function InkCheck({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`ink-check ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength={1} d="M8 26.5c4 3 7 6.5 9.5 11C22 27 29.5 16.5 41 9" />
    </svg>
  );
}

/** A small drawn tick for a count someone confirmed. Not green: confirming a line is not approving an order. */
export function Tick() {
  return (
    <svg viewBox="0 0 18 18" className="tick" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength={1} d="M3 9.8l3.9 3.9L15 4.6" />
    </svg>
  );
}
