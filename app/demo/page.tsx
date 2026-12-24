import type { Metadata } from "next";
import { OrderDemo } from "@/components/OrderDemo";
import { BookButton } from "@/components/BookButton";
import { PageIntro } from "@/components/ui";

export const metadata: Metadata = {
  title: "Demo",
  description: "Try BetterDesk on three made-up orders. See what gets matched, what gets flagged and why a person approves every order.",
  alternates: { canonical: "/demo" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="Try it on a sample order">
        <p>Three made-up orders. Nothing you do here is saved or sent anywhere.</p>
      </PageIntro>
      <div className="frame pb-10">
        <OrderDemo showLinks />
        <div className="mt-8"><BookButton /></div>
      </div>
    </>
  );
}
