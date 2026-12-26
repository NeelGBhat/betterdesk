import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Chooser } from "@/components/Chooser";
import { Inbox } from "@/components/Inbox";
import { Opening } from "@/components/Opening";
import { OrderDemo } from "@/components/OrderDemo";
import { Picture } from "@/components/Picture";
import { Closing, More, Tile } from "@/components/ui";
import { CALC_DEFAULTS, calculate, hoursText } from "@/lib/calculator";
import { count } from "@/lib/demo/catalog";
import { SAMPLES } from "@/lib/demo/fixtures";
import { PRICING, usd } from "@/lib/pricing";
import { estimateFor } from "@/lib/selection";
import { match } from "@/lib/workflows/bill";
import { BILL, INVOICE, LEDGERS, QUOTE, SLIPS, SUPPLIER_PO } from "@/lib/workflows/fixtures";
import { applied, verdict } from "@/lib/workflows/payment";
import { priceLines } from "@/lib/workflows/quote";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const { bundle } = SAMPLES.packaging;
const { revision } = SAMPLES.cleaning;
const whole = (c: number) => usd(c, { whole: true });
const most = PRICING.includedOrdersPerMonth.toLocaleString("en-US");

// The sentence above the calculator says what the calculator starts with.
const start = calculate(CALC_DEFAULTS), before = Number(CALC_DEFAULTS.minutes), after = before * (1 - Number(CALC_DEFAULTS.share) / 100);
const back = start.ok ? hoursText(start.result.timeBack).replace(".5", "½") : "";

// The figures under the four emails, worked out by the same code that runs the examples.
const [boxes, tape] = QUOTE.lines;
const bill = match(BILL, SUPPLIER_PO, [SLIPS[0]]), paid = applied(INVOICE, LEDGERS.part), left = verdict(INVOICE, LEDGERS.part, true);
const PAPERS = {
  quotes: [
    { label: "300 boxes, in bundles of 25", note: `${boxes.qty} × ${usd(boxes.sellPriceCents ?? 0)}`, value: usd(priceLines([boxes]).cents ?? 0) },
    { label: "Clear tape", note: `${count(tape.qty ?? 0, "case")} × ${usd(tape.sellPriceCents ?? 0)}`, value: usd(priceLines([tape]).cents ?? 0) },
    { label: "Goods, before shipping and tax", value: usd(priceLines(QUOTE.lines).cents ?? 0), total: true },
    { label: "Reply", note: "Asked at 9:12 a.m. It’s 10:12 now.", value: "Nobody yet", ask: true },
  ],
  orders: [
    { label: "Yesterday’s order", note: "PO 7731, not shipped", value: `${revision.was} boxes` },
    { label: "Today’s email", note: "PO 7731 again", value: `${revision.now} boxes` },
    { label: "Added", note: `${usd(revision.unitCents)} a box`, value: `${revision.now - revision.was} boxes`, ask: true, total: true },
  ],
  bills: [
    { label: "You ordered", value: count(SUPPLIER_PO.qty, "bundle") },
    { label: "Receiving slip", value: count(bill.received ?? 0, "bundle") },
    { label: "They billed", value: count(bill.billed, "bundle") },
    { label: "To check", note: usd(bill.shortCents ?? 0), value: count(bill.short ?? 0, "bundle"), ask: true, total: true },
  ],
  collections: [
    { label: "Invoiced", note: INVOICE.no, value: usd(INVOICE.cents) },
    { label: "Payment on record", note: "Posted Tuesday", value: `−${usd(paid)}` },
    { label: "Still open", value: usd(left.openCents ?? 0), total: true },
  ],
};

export default function Home() {
  return (
    <>
      <Opening />

      <Tile tone="sun" id="demo" aria-labelledby="desk" className="tile-short decide">
        <div className="frame">
          <h2 id="desk" className="h2 head-copy">Eight yesterday. Ten today. How many go on the truck?</h2>
          <p className="lead mt-4">Yesterday’s order is still open. Both emails say PO 7731.</p>
          <div className="mt-6 md:mt-9"><OrderDemo headingLevel={3} initial="cleaning" /></div>
        </div>
      </Tile>

      <Tile aria-labelledby="waiting" className="tile-short">
        <div className="frame">
          <h2 id="waiting" className="h2 head-copy" data-reveal="rise">What’s waiting in your inbox?</h2>
          <p className="lead mt-4 max-w-[38rem]">These four lines are made up. You’ve probably read something close to them this week.</p>
          <Inbox papers={PAPERS} />
          <p className="mt-6"><More href="/workflows">See how they work together</More></p>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="setup-line" className="tile-short">
        <div className="frame scene scene-wide">
          <div data-reveal="rise">
            <h2 id="setup-line" className="h2">Your customers can keep emailing you.</h2>
            <p className="lead">They ask for {bundle.requested} boxes. You sell bundles of {bundle.perBundle}. During setup we agree that the order should show {bundle.qty} bundles, and when your team needs to check.</p>
            <p className="soft mt-4 max-w-[31rem]">Someone on your team approves the work before it goes any further. We confirm how the approved work gets into your system before you sign.</p>
            <p className="mt-3"><More href="/how-it-works#setup">How we set it up and test it</More></p>
          </div>
          <div className="sum-art">
            <Picture crop="stock_two" sizes="(min-width: 60rem) 44rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, seen from above, in three rows of four." />
            <p className="sum-line sum-pair"><span>{bundle.requested} boxes</span> <span>{bundle.qty} bundles</span></p>
          </div>
        </div>
      </Tile>

      <Tile aria-labelledby="hour" className="tile-short">
        <div className="frame" id="hour">
          <Calculator
            title="What would an hour back each day be worth?"
            lead={<p>At {CALC_DEFAULTS.orders} orders a day, cutting entry and review from {before} minutes to {after} would give your team {back} hours a month. Change the numbers to match your desk.</p>}
            foot={<div className="flex flex-wrap gap-x-8"><More href="/savings">Print an estimate, or add other jobs</More><More href={estimateFor(["bills"])}>Estimate supplier bills instead</More></div>}
          />
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="start" className="tile-short">
        <div className="frame start">
          <div>
            <h2 id="start" className="h2" data-reveal="rise">Start with the job that takes the longest.</h2>
            <p className="lead mt-5 max-w-[33rem]">Order entry is {whole(PRICING.monthlyCents)} a month for up to {most} orders a month. Setup is separate: {whole(PRICING.setupCents)}, once. The first two clients pay {whole(PRICING.introSetupCents)}.</p>
            <p className="soft mt-4 max-w-[33rem]">Quotes, Bills, Collections and any combination are quoted after we check your volume and system.</p>
            <p className="mt-3"><More href="/products">Compare the four jobs</More></p>
          </div>
          <Chooser />
        </div>
      </Tile>

      <Closing full ask="Which email slowed you down today?">Tell us what someone had to look up or type twice. We’ll talk through the steps and see whether the numbers work.</Closing>
    </>
  );
}
