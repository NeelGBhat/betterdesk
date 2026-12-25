import type { Metadata } from "next";
import { OrderDemo } from "@/components/OrderDemo";
import { Closing, Tile } from "@/components/ui";

export const metadata: Metadata = {
  title: "Demo",
  description: "Try BetterDesk on three made-up orders. See what gets matched, what gets flagged and why a person approves every order.",
  alternates: { canonical: "/demo" },
};

export default function Page() {
  return (
    <>
      <Tile tone="grey" className="!pt-[calc(var(--bar)+clamp(2rem,4.5vw,4rem))]">
        <div className="frame">
          <div className="center">
            <h1 className="h2">You’re the order desk.</h1>
            <p className="lead mt-4">Three made-up orders. Nothing you do here is saved or sent anywhere.</p>
          </div>
          <div className="mt-8 md:mt-10"><OrderDemo showLinks /></div>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
