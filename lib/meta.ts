import type { Metadata } from "next";
import card from "@/app/opengraph-image.jpg";
import { SITE_NAME } from "./site";

/** Next gives the shared picture to a page only while that page adds nothing of its own to its card, so it is named here again. */
const picture = {
  url: card.src, width: card.width, height: card.height,
  alt: "The words Less time retyping orders on cream paper, beside eight boxes of gloves stacked on a desk in low morning sun, two more boxes and an open parcel.",
};

/** Title, search description and address of one page. The same words go on the card people see when somebody shares its link. */
export const meta = (title: string, description: string, path: string): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: "website", siteName: SITE_NAME, title: `${title} | ${SITE_NAME}`, description, images: [picture] },
});
