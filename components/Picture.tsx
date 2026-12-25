import type { Ref } from "react";
import { PHOTOS } from "@/lib/photos";

export type CropName = keyof typeof PHOTOS;
export const PHONE = "(max-width: 55.99rem)";
const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

type Props = {
  crop: CropName;
  /** A tighter crop for narrow screens, or "none" to download nothing there. */
  phone?: CropName | "none";
  /** With "none": the widths that download nothing. Phones and small tablets unless told otherwise. */
  unless?: string;
  sizes: string;
  alt: string;
  first?: boolean;
  imgRef?: Ref<HTMLImageElement>;
  eager?: boolean;
};

/** One photograph with its own phone crop. The browser fetches a single file. */
export function Picture({ crop, phone, unless = PHONE, sizes, alt, first = false, eager = false, imgRef }: Props) {
  const wide = PHOTOS[crop];
  const small = phone && phone !== "none" ? PHOTOS[phone] : null;
  return (
    <picture>
      {phone === "none" && <source media={unless} srcSet={NOTHING} />}
      {small && <source media={PHONE} type="image/avif" srcSet={small.avif} sizes="100vw" width={small.width} height={small.height} />}
      {small && <source media={PHONE} type="image/webp" srcSet={small.webp} sizes="100vw" width={small.width} height={small.height} />}
      <source type="image/avif" srcSet={wide.avif} sizes={sizes} />
      <source type="image/webp" srcSet={wide.webp} sizes={sizes} />
      <img
        ref={imgRef}
        src={wide.src}
        width={wide.width}
        height={wide.height}
        alt={alt}
        decoding="async"
        loading={first || eager ? "eager" : "lazy"}
        fetchPriority={first ? "high" : undefined}
      />
    </picture>
  );
}
