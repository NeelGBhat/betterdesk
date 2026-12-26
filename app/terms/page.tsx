import { LegalNote } from "@/components/LegalNote";
import { FillIn, PageIntro } from "@/components/ui";
import { PRICING } from "@/lib/pricing";
import { FOUNDER_NAME, LEGAL_NAME } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Terms",
  "Terms for using the BetterDesk website.",
  "/terms",
);

export default function Page() {
  return (
    <>
      <PageIntro title="Website terms" />
      <div className="frame pb-20 md:pb-28" data-tone="light"><div className="prose">
        <LegalNote />
        <p>These terms cover this website, run by {LEGAL_NAME ?? FOUNDER_NAME ?? <FillIn what="legal business name" />}. They do not cover client work.</p>
        <h2 className="h3">The examples are made up</h2>
        <p>The demo and the examples use made-up customers, suppliers, orders, invoices, payments, items and prices. They show how the service is meant to work. They don’t process real records, send anything or move money.</p>
        <h2 className="h3">The estimates use your numbers</h2>
        <p>The savings estimates only work with what you enter. They are not a promise or a quote. A fee you type in to try is your own number and not our price.</p>
        <h2 className="h3">Prices and service</h2>
        <p>This site describes four services we can be asked to set up: Quotes, Orders, Bills and Collections. The prices shown are for Orders on its own, up to {PRICING.includedOrdersPerMonth.toLocaleString("en-US")} orders a month. Any other service or combination is quoted after we check your volume and system. Picking services on this site is a request to talk. It is not an order.</p>
        <p>Service begins only under a separate written agreement signed by both sides, which sets the scope, what the work has to get right, payment and how data is handled. The refund described for the Orders trial applies to Orders. Other services have the terms in their own agreement.</p>
        <p>Collections prepares payment reminders for your team to check. BetterDesk is not a collection agency and does not contact your customers, collect debts or handle payments.</p>
        <h2 className="h3">Please don’t send private information</h2>
        <p>Do not send customer orders or private information through this website.</p>
        <h2 className="h3">The product pictures are computer-made</h2>
        <p>We modeled the boxes, tape, gloves, cable reels, plants and containers ourselves. They show the kind of goods a distributor ships, not real stock, a real client or a promise about size.</p>
      </div></div>
    </>
  );
}
