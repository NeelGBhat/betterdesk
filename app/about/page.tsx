import type { Metadata } from "next";
import { Closing, FillIn, PageIntro } from "@/components/ui";
import { FOUNDER_BIO, FOUNDER_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "BetterDesk is a new, local service for small wholesalers in Fremont, Newark, Union City and Hayward.",
  alternates: { canonical: "/about" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="A new, local service">
        <p>BetterDesk is just starting. It serves small wholesalers in Fremont, Newark, Union City and Hayward first, then the wider Bay Area.</p>
      </PageIntro>
      <dl className="frame pb-16 md:pb-24">
        <div className="fact border-t border-rule">
          <dt>Who runs it</dt>
          <dd><span className="block font-semibold text-ink">{FOUNDER_NAME ?? <FillIn what="founder name" />}</span><span className="mt-1.5 block">{FOUNDER_BIO ?? <FillIn what="short founder bio" />}</span></dd>
        </div>
        <div className="fact">
          <dt>What to expect</dt>
          <dd>You deal with one person who sets up your orders, learns your item list and fixes things when they change. If BetterDesk is not a good fit for your volume, we will say so.</dd>
        </div>
      </dl>
      <Closing />
    </>
  );
}
