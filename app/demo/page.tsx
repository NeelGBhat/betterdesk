import type { Metadata } from "next";
import { BookButton } from "@/components/BookButton";
import { OrderDemo } from "@/components/OrderDemo";

export const metadata: Metadata = {
  title: "Demo",
  description: "Try BetterDesk on three made-up orders. See what gets matched, what gets flagged and why a person approves every order.",
  alternates: { canonical: "/demo" },
};

export default function Page() {
  return (
    <div className="frame pb-20 pt-6 md:pb-28 md:pt-9">
      <h1 className="h2">Try it on a sample order</h1>
      <p className="lede mb-7 mt-2">Three made-up orders. Nothing you do here is saved or sent anywhere.</p>
      <OrderDemo showLinks picture />
      <div className="mt-9"><BookButton /></div>
    </div>
  );
}
