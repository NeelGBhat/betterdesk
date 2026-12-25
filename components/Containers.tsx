/** Two plain outlines of nursery containers. They show the kind of container and nothing about the tree in it. */
export function RoundPot({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M17 26h38v6H17z" fill="#fff" />
      <path d="M20 32h32l-4 30H24z" fill="#fff" />
      <path d="M24 26c2-3 6-4.5 12-4.5S46 23 48 26" />
    </svg>
  );
}

export function WoodBox({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M7 22h58l-5 40H12z" fill="#fff" />
      <path d="M8.3 32h55.4M9.6 42h52.8M10.9 52h50.2" />
      <path d="M17 22l3 40M55 22l-3 40" />
      <path d="M14 22c4-4 12-5.5 22-5.5S54 18 58 22" />
    </svg>
  );
}
