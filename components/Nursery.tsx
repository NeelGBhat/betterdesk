import { NURSERY } from "@/lib/art";

/** The drawing at the end of every page: Dana's plants in rows, and one Japanese maple where the lane ends. Decoration only. */
export function Nursery() {
  return (
    <div className="nursery" aria-hidden="true" data-reveal="settle">
      {(["far", "near"] as const).map((layer) => (
        <picture key={layer} data-layer={layer}>
          <source media="(min-width: 48rem)" srcSet={NURSERY[layer].wide} width={1600} height={440} />
          <img src={NURSERY[layer].phone} alt="" width={390} height={235} loading="lazy" decoding="async" />
        </picture>
      ))}
    </div>
  );
}
