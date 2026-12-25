import { PHOTOS } from "@/lib/photos";

export type CropName = keyof typeof PHOTOS;

/** A full-width picture that comes closer on phones: zoom is how much, at is the point that stays in the middle (0 to 1). */
export function WideShot({ crop, alt, zoom = 1, at = 0.5, lights = false, first = false, className = "" }: { crop: CropName; alt: string; zoom?: number; at?: number; lights?: boolean; first?: boolean; className?: string }) {
  return (
    <div className={`wide-shot ${lights ? "lights" : ""} ${className}`} style={{ "--zoom": zoom, "--at": at } as React.CSSProperties}>
      <Picture crop={crop} sizes={`(min-width: 100rem) 100rem, (min-width: 48rem) 100vw, ${Math.round(zoom * 100)}vw`} alt={alt} first={first} />
    </div>
  );
}

type Props = {
  crop: CropName;
  /** A tighter composition for narrow screens. */
  phone?: CropName;
  sizes: string;
  alt: string;
  first?: boolean;
  className?: string;
};

/** One picture, with its own phone composition when it has one. The browser fetches a single file. */
export function Picture({ crop, phone, sizes, alt, first = false, className }: Props) {
  const wide = PHOTOS[crop];
  const small = phone ? PHOTOS[phone] : null;
  const PHONE = "(max-width: 47.99rem)";
  return (
    <picture>
      {small && <source media={PHONE} type="image/avif" srcSet={small.avif} sizes="100vw" width={small.width} height={small.height} />}
      {small && <source media={PHONE} type="image/webp" srcSet={small.webp} sizes="100vw" width={small.width} height={small.height} />}
      <source type="image/avif" srcSet={wide.avif} sizes={sizes} />
      <img
        src={wide.src}
        srcSet={wide.webp}
        sizes={sizes}
        width={wide.width}
        height={wide.height}
        alt={alt}
        className={className}
        decoding="async"
        loading={first ? "eager" : "lazy"}
        fetchPriority={first ? "high" : undefined}
      />
    </picture>
  );
}
