"use client";

// The file names are looked up in the browser too. As a server component each picture would write its whole list into the page a second time.
import { PHOTOS } from "@/lib/photos";

export type CropName = keyof typeof PHOTOS;

/** A full-width picture that comes closer on phones: zoom is how much, at is the point that stays in the middle (0 to 1). */
export function WideShot({ crop, alt, zoom = 1, at = 0.5, first = false, className = "" }: { crop: CropName; alt: string; zoom?: number; at?: number; first?: boolean; className?: string }) {
  return (
    <div className={`wide-shot ${className}`} style={{ "--zoom": zoom, "--at": at } as React.CSSProperties}>
      <Picture crop={crop} sizes={`(min-width: 100rem) 100rem, (min-width: 48rem) 100vw, ${Math.round(zoom * 100)}vw`} alt={alt} first={first} />
    </div>
  );
}

/** Eight boxes, and the two that make it ten. The two are their own small picture, laid exactly where they stand. */
export function TenBoxes({ className = "" }: { className?: string }) {
  const sizes = "(min-width: 60rem) 62vw, 100vw";
  return (
    <div className={`ten ${className}`}>
      <Picture crop="eight" phone="eight_phone" sizes={sizes} alt="A neat stack of eight glove boxes in low light, and two more set down beside it." />
      <span className="ten-two" data-reveal="set"><Picture crop="ten" phone="ten_phone" sizes="(min-width: 60rem) 31vw, 50vw" phoneSizes="72vw" alt="" /></span>
    </div>
  );
}

type Props = {
  crop: CropName;
  /** A tighter composition for narrow screens, and the width at which it takes over. */
  phone?: CropName;
  narrow?: string;
  sizes: string;
  phoneSizes?: string;
  alt: string;
  /** The picture people see first: fetched at once, ahead of the rest. */
  first?: boolean;
  /** On the first screen, but not the main thing: fetched at once, behind the rest. */
  soon?: boolean;
  className?: string;
};

/** One picture, with its own phone composition when it has one. The browser fetches a single file. */
export function Picture({ crop, phone, narrow = "(max-width: 47.99rem)", sizes, phoneSizes = "100vw", alt, first = false, soon = false, className }: Props) {
  const wide = PHOTOS[crop];
  const small = phone ? PHOTOS[phone] : null;
  return (
    <picture>
      {small && <source media={narrow} type="image/avif" srcSet={small.avif} sizes={phoneSizes} width={small.width} height={small.height} />}
      {small && <source media={narrow} type="image/webp" srcSet={small.webp} sizes={phoneSizes} width={small.width} height={small.height} />}
      <source type="image/avif" srcSet={wide.avif} sizes={sizes} />
      <img
        src={wide.src}
        srcSet={wide.webp}
        sizes={sizes}
        width={wide.width}
        height={wide.height}
        alt={alt}
        className={className}
        decoding={first ? "sync" : "async"}
        loading={first || soon ? "eager" : "lazy"}
        fetchPriority={first ? "high" : soon ? "low" : undefined}
      />
    </picture>
  );
}
