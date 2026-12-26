import Link from "next/link";
import { Picture } from "@/components/Picture";
import { BillExample } from "@/components/workflows/BillExample";
import { Desk } from "@/components/workflows/Desk";
import { OrderExample } from "@/components/workflows/OrderExample";
import { PaymentExample } from "@/components/workflows/PaymentExample";
import { QuoteExample } from "@/components/workflows/QuoteExample";
import { Closing, More, Tile } from "@/components/ui";
import { PRICING, usd } from "@/lib/pricing";
import { DEMO_LABEL } from "@/lib/site";
import { contactAbout } from "@/lib/topics";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Workflows",
  "Four made-up examples from a wholesaler’s inbox. Order entry is the new service. Quotes, supplier bills and payment reminders are planned.",
  "/workflows",
);

const Ask = ({ href, children }: { href: string; children: React.ReactNode }) => <Link className="link" href={href}>{children}</Link>;

export default function Page() {
  return (
    <>
      <Tile className="page-hero desk-hero">
        <div className="frame desk-open">
          <div>
            <h1 className="h1">What happens to the next email?</h1>
            <p className="lead mt-6">We’re starting with order entry. These examples show the other work we’d like to explore with distributors.</p>
            <div className="btn-pair mt-7">
              <Link href="/demo" className="btn btn-primary btn-large">{DEMO_LABEL}</Link>
              <More href="/pricing">What order entry costs</More>
            </div>
          </div>
          <div className="desk-art"><Picture crop="desk" sizes="(min-width: 60rem) 38rem, 92vw" alt="A taped cardboard box, a roll of packing tape and a folded packing list, in low morning sun." first /></div>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="examples" className="desk-tile">
        <div className="frame">
          <h2 id="examples" className="h2 desk-line">Four emails at a made-up packaging distributor.</h2>
          <Desk>
            <noscript><p className="hint mb-4">The four examples are below, one after another. Turn on JavaScript to press their buttons.</p></noscript>
            <QuoteExample contact={<>Do quotes wait in your inbox? <Ask href={contactAbout("quotes")}>Tell us who answers them now</Ask>.</>} />
            <OrderExample contact={<>Order entry is {usd(PRICING.monthlyCents, { whole: true })} a month after setup. <Ask href={contactAbout("orders")}>Ask about a trial</Ask>.</>} />
            <BillExample contact={<>Do bills and slips disagree where you work? <Ask href={contactAbout("bills")}>Tell us how you find out</Ask>.</>} />
            <PaymentExample contact={<>Ever chased somebody who had paid? <Ask href={contactAbout("collections")}>Tell us what went wrong</Ask>.</>} />
          </Desk>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
