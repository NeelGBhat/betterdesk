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
      <div className="frame pb-12">
        <section className="rule-t prose-w py-8">
          <h2 className="h2">Who runs it</h2>
          <p className="mt-4 text-lg font-semibold">{FOUNDER_NAME ?? <FillIn what="founder name" />}</p>
          <p className="mt-2">{FOUNDER_BIO ?? <FillIn what="short founder bio" />}</p>
        </section>
        <section className="rule-t prose-w py-8">
          <h2 className="h2">What to expect</h2>
          <p className="mt-4">
            You deal with one person who sets up your orders, learns your item list and fixes things when they change. If BetterDesk is not a good fit for your volume, we will say so.
          </p>
        </section>
      </div>
      <Closing />
    </>
  );
}
