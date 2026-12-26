import type { Metadata } from "next";
import { Picture } from "@/components/Picture";
import { More, Tile } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Tile className="page-hero">
      <div className="frame lost">
        <div>
          <h1 className="h1">This page isn’t on the shelf.</h1>
          <p className="lead mt-5 max-w-[32rem]">The address may have a typo, or the page has moved. Nothing is wrong with your browser.</p>
          <p className="mt-5 flex flex-col items-start"><More href="/">Go to the home page</More><More href="/products">See the four jobs</More><More href="/contact#call">Talk to us</More></p>
        </div>
        <div className="lost-art"><Picture crop="stock" sizes="(min-width: 60rem) 36rem, 92vw" alt="" /></div>
      </div>
    </Tile>
  );
}
