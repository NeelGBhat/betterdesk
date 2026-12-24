import { LEGAL_REVIEWED } from "@/lib/site";

/** Stays on the page until a qualified person has reviewed it and the founder confirms. Never removed automatically. */
export function LegalNote() {
  if (LEGAL_REVIEWED) return null;
  return (
    <p className="flag frame-note mb-8 rounded-md p-4 font-semibold text-check-ink" data-legal-draft>
      Draft: needs legal review before launch.
    </p>
  );
}
