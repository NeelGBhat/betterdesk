import type { Metadata } from "next";
import { Day, type Hour } from "@/components/Day";
import { Faq } from "@/components/Faq";
import { HoursBack } from "@/components/HoursBack";
import { Lit } from "@/components/Lit";
import { Opening } from "@/components/Opening";
import { OrderDemo } from "@/components/OrderDemo";
import { Picture } from "@/components/Picture";
import { Stack } from "@/components/Stack";
import { Trades } from "@/components/Trades";
import { Trail } from "@/components/Trail";
import { Walk } from "@/components/Walk";
import { Paper } from "@/components/workflows/Sheet";
import { Closing, More, Tile } from "@/components/ui";
import { count } from "@/lib/demo/catalog";
import { SAMPLES } from "@/lib/demo/fixtures";
import { FAQ, PRICING, usd } from "@/lib/pricing";
import { SERVICES } from "@/lib/services";
import { match } from "@/lib/workflows/bill";
import { BILL, INVOICE, LEDGERS, QUOTE, SLIPS, SUPPLIER_PO } from "@/lib/workflows/fixtures";
import { applied, verdict } from "@/lib/workflows/payment";
import { priceLines } from "@/lib/workflows/quote";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const whole = (c: number) => usd(c, { whole: true });
const most = PRICING.includedOrdersPerMonth.toLocaleString("en-US");
const { bundle } = SAMPLES.packaging;

// The answers in the examples, worked out by the same code that runs them.
const goods = priceLines(QUOTE.lines).cents ?? 0, short = match(BILL, SUPPLIER_PO, [SLIPS[0]]).short ?? 0;
const paid = applied(INVOICE, LEDGERS.part), left = verdict(INVOICE, LEDGERS.part, true).openCents ?? 0;

const HOURS: readonly Hour[] = [
  { at: "8:00 a.m.", what: "Orders came in overnight.", before: "Someone opens each email, looks up the items and types the lines into your system.", after: "The lines are already filled in, and the ones with a question are marked.", crop: "day_early", alt: "A clipboard on the packing bench in early light, holding order PO 1042." },
  { at: "10:30 a.m.", what: "A buyer asks for a price.", before: "You look up the pack size and what that customer usually pays, then write back when you get a minute.", after: "A draft with their agreed price is waiting for you to read and send.", crop: "day_late", alt: "The clipboard later in the morning. It holds an email that asks for a price on 300 boxes." },
  { at: "1:30 p.m.", what: "A supplier’s bill arrives.", before: "You find the purchase order and the receiving slip and go through them line by line.", after: `All three are on one screen, and the ${short} bundles that don’t match are marked.`, crop: "day_after", alt: `The clipboard in the afternoon, with a supplier’s bill for ${count(BILL.qty, "bundle")}. Only ${SLIPS[0].qty} were received.` },
  { at: "4:00 p.m.", what: "Some invoices are overdue.", before: "You check the bank and the books before you write to anyone, in case they’ve already paid.", after: "Payments posted in your books are already taken off. You check the bank for anything newer, read the reminder and decide whether it goes out.", crop: "day_evening", alt: `The clipboard in evening light, with an invoice for ${usd(INVOICE.cents)}. ${usd(paid)} is paid and ${usd(left)} is still open.` },
];

const SETUP = [
  { t: "We talk for 15 minutes.", d: "You tell us what you sell, what your team types by hand and which system it goes into." },
  { t: "You get a price in writing.", d: "First we check what your system can take in. The agreement says what we’ll do, what it costs and, for Orders, how accurate it has to be." },
  { t: "You sign, and we run a trial on orders you’ve already filled.", d: "Half of the setup fee is due when we start. You send 20 past orders in a secure way we agree on first. We set BetterDesk up with some of them and test it on the rest." },
  { t: "Your team runs both for a week, then picks the day to switch.", d: "They enter orders the way they do now, and BetterDesk prepares the same ones separately so you can compare." },
];

const CAUGHT = [
  { t: "A person approves everything", d: "BetterDesk prepares the work. It never enters an order, sends an email or pays a bill that nobody on your team has approved." },
  { t: "Unclear lines are marked", d: "If it isn’t clear which size the customer means, or how many, the line is marked with the question your team has to answer." },
  { t: "The trial uses your own orders", d: "You see how it does on your customers’ emails and your item codes before you rely on it." },
  { t: "The target is in writing", d: "For Orders, we agree on an accuracy target before we start. If the trial misses it, you get back everything you paid for setup." },
];

const ASKED = ["Is BetterDesk software, or a person?", "Can we keep the software we already use?", "Do our customers have to change anything?", "How accurate is it?", "Will it ask us about every order?", "What if we don’t get many orders?", "Who do we deal with, and what if they’re away?", "Is there a long contract?"];

export default function Home() {
  return (
    <>
      <Opening />

      <Tile tone="sun" id="demo" aria-labelledby="desk" className="tile-short decide">
        <div className="frame">
          <div className="mid">
            <h2 id="desk" className="h2" data-reveal="rise">Check this order yourself.</h2>
            <p className="lead mt-4">This is the same email, with the order BetterDesk would prepare from it. There’s one number to check.</p>
          </div>
          <div className="mt-8 md:mt-12"><OrderDemo headingLevel={3} initial="packaging" solo /></div>
          <p className="mid mt-6"><More href="/demo#sample-cleaning">Try a harder one: they ordered 8 yesterday and wrote 10 today</More></p>
        </div>
      </Tile>

      <Tile aria-label="The problem" className="say-tile">
        <div className="frame"><Lit>Somebody in your office opens each of these emails, looks up the codes, works out the pack sizes and types it all in, and then there are quotes, supplier bills and late payments to get to.</Lit></div>
      </Tile>

      <Tile aria-labelledby="jobs" className="stack-tile">
        <div className="frame">
          <div className="mid">
            <h2 id="jobs" className="h2" data-reveal="rise">BetterDesk can help with four jobs.</h2>
            <p className="lead mt-4">Start with one. Add another if the first one helps.</p>
          </div>
          <Stack>
            <article className="sheet sheet-orders">
              <div className="sheet-words">
                <h3 className="sheet-name">Orders</h3>
                <p className="sheet-say">“Please send {bundle.phrase}.”</p>
                <p className="sheet-tell">BetterDesk turns an emailed order into lines with your item codes, pack sizes and prices. If something isn’t clear, it marks the line and asks.</p>
                <More href={SERVICES.orders.page}>How order entry works</More>
              </div>
              <div className="sheet-art">
                <Picture crop="cartons" sizes="(min-width: 60rem) 40rem, 88vw" alt="Twelve strapped bundles of flat cardboard boxes, stacked in three piles, and one box folded up beside them." />
                <p className="sheet-num"><b className="num">{count(bundle.qty ?? 0, "bundle")}</b> <span>for {bundle.requested} boxes</span></p>
              </div>
            </article>
            <article className="sheet sheet-quotes">
              <div className="sheet-words">
                <h3 className="sheet-name">Quotes</h3>
                <p className="sheet-say">“{SERVICES.quotes.says}”</p>
                <p className="sheet-tell">BetterDesk drafts a reply with your pack sizes and that customer’s prices, so your sales rep doesn’t have to look them up before writing back.</p>
                <More href={SERVICES.quotes.page}>How quotes work</More>
              </div>
              <div className="sheet-art">
                <Picture crop="stock_two" sizes="(min-width: 60rem) 40rem, 88vw" alt="Twelve strapped bundles of flat cardboard boxes, seen from above." />
                <p className="sheet-num"><b className="num">{usd((bundle.qty ?? 0) * bundle.unitCents)}</b> <span>for the boxes, ready for you to check</span></p>
              </div>
            </article>
            <article className="sheet sheet-bills">
              <div className="sheet-words">
                <h3 className="sheet-name">Bills</h3>
                <p className="sheet-say">“{SERVICES.bills.says}”</p>
                <p className="sheet-tell">BetterDesk puts the bill next to your purchase order and the receiving slip and marks what doesn’t match. Your team finds out why before the bill is posted.</p>
                <More href={SERVICES.bills.page}>How bill checks work</More>
              </div>
              <div className="sheet-art">
                <div className="stock-art"><Picture crop="stock" sizes="(min-width: 60rem) 40rem, 88vw" alt="Ten strapped bundles, and two empty places where the last ones should be." /><i aria-hidden="true" /><i aria-hidden="true" /></div>
                <p className="sheet-num" data-ask=""><b className="num">{count(short, "bundle")}</b> <span>to ask about</span></p>
              </div>
            </article>
            <article className="sheet sheet-collections dark">
              <div className="sheet-words">
                <h3 className="sheet-name">Collections</h3>
                <p className="sheet-say">“{SERVICES.collections.says}”</p>
                <p className="sheet-tell">BetterDesk checks what the customer says against the payments in your books, works out what’s still open and drafts a reminder. You decide whether to send it.</p>
                <More href={SERVICES.collections.page}>How payment reminders work</More>
              </div>
              <div className="sheet-art">
                <div className="owed" aria-hidden="true" style={{ "--paid": paid / INVOICE.cents } as React.CSSProperties}><i /><p><span>{whole(paid)} paid</span> <span>{whole(INVOICE.cents)} billed</span></p></div>
                <p className="sheet-num"><b className="num">{usd(left)}</b> <span>still open</span></p>
              </div>
            </article>
          </Stack>
        </div>
      </Tile>

      <Tile aria-labelledby="through" className="join">
        <div className="frame">
          <div className="split-head">
            <h2 id="through" className="h2" data-reveal="rise">How the four jobs fit together.</h2>
            <p className="lead">They use the same item list, pack sizes and customer names, so you only explain those once.</p>
          </div>
          <Trail stops={[
            { job: "Quote", no: <Paper no={QUOTE.no} />, num: usd(goods), say: `A customer asks for a price on ${bundle.requested} boxes and some tape.` },
            { job: "Order", no: <>PO <Paper no={SAMPLES.packaging.po} /></>, num: count(bundle.qty ?? 0, "bundle"), say: `They order by email and count in boxes. You sell bundles of ${bundle.perBundle}, so ${bundle.requested} becomes ${bundle.qty}.` },
            { job: "Payment reminder", no: <Paper no={INVOICE.no} />, num: usd(left), say: `The customer has paid ${whole(paid)} of ${whole(INVOICE.cents)}. A reminder asks only for the rest.` },
            { job: "Supplier’s bill", no: <Paper no={BILL.no} />, num: `${SLIPS[0].qty} of ${BILL.qty}`, say: "Separately, you restock the same boxes. The supplier bills you for twelve bundles, but the receiving slip shows ten.", apart: true },
          ]} />
          <p className="mt-8 flex flex-wrap items-center gap-x-8"><More href="/workflows">Follow these papers step by step</More><span className="soft small">Made-up customers and amounts.</span></p>
        </div>
      </Tile>

      <Tile aria-labelledby="day" className="day-tile join">
        <div className="frame">
          <h2 id="day" className="h2" data-reveal="rise">What changes on a normal day.</h2>
          <Day hours={HOURS} />
          <p className="soft mt-8">This assumes you use all four. If you start with one, only that part of the day changes.</p>
        </div>
      </Tile>

      <Tile tone="sun" id="hour" aria-label="The time it could save">
        <div className="frame"><HoursBack title="How much time could it save you?" /></div>
      </Tile>

      <Tile aria-labelledby="trades">
        <div className="frame">
          <div className="mid">
            <h2 id="trades" className="h2" data-reveal="rise">What BetterDesk asks depends on what you sell.</h2>
            <p className="lead mt-4">Here are made-up examples from four trades.</p>
          </div>
          <div className="mt-[clamp(2.5rem,5vw,4.5rem)]"><Trades row /></div>
          <p className="mid mt-8"><More href="/industries">If you sell something else</More></p>
        </div>
      </Tile>

      <Tile id="setup" aria-labelledby="setup-t" className="join">
        <div className="frame">
          <Walk title={<h2 id="setup-t" className="h2" data-reveal="rise">How setup works.</h2>} lead="You don’t pay anything or send any paperwork before you sign." foot={<More href="/how-it-works#setup">See every step</More>}>
            {SETUP.map((s) => <li key={s.t}><h3 className="walk-say">{s.t}</h3><p className="walk-tell">{s.d}</p></li>)}
          </Walk>
        </div>
      </Tile>

      <Tile aria-labelledby="caught" className="join">
        <div className="frame caught">
          <div>
            <h2 id="caught" className="h2" data-reveal="rise">How mistakes get caught.</h2>
            <dl className="ruled">{CAUGHT.map((c) => <div key={c.t}><dt>{c.t}</dt><dd>{c.d}</dd></div>)}</dl>
            <p className="mt-6"><More href="/security">Who checks the work, and what happens to your data</More></p>
          </div>
          <figure className="held" data-reveal="rise">
            <div className="held-sheet">
              <p className="held-said">“Please send <mark>{bundle.phrase}</mark>…”</p>
              <p className="held-ask">They want {bundle.requested} boxes. Is {bundle.qty} bundles right?</p>
              <p className="held-why num">{bundle.requested} ÷ {bundle.perBundle} in a bundle = {bundle.qty}</p>
              <p><span className="held-tag">Needs your OK</span></p>
            </div>
            <figcaption>This line can’t be approved until somebody answers. Example with made-up data.</figcaption>
          </figure>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="price" className="price-tile">
        <div className="frame mid">
          <h2 id="price" className="price-head"><span>Order entry costs</span> <b className="num">{whole(PRICING.monthlyCents)}</b> <span>a month</span></h2>
          <p className="lead">That covers up to {most} orders a month. Setup is {whole(PRICING.setupCents)}, once, half when you sign and half at go-live. BetterDesk is new, so the first two clients pay {whole(PRICING.introSetupCents)}.</p>
          <p className="soft">Quotes, supplier bills and payment reminders are priced for your business after we’ve looked at your volume and your system.</p>
          <div className="btn-pair"><More href="/pricing">What the price includes</More><More href="/pricing#scope">Ask about other jobs</More></div>
        </div>
      </Tile>

      <Tile aria-labelledby="faq">
        <div className="frame beside">
          <div className="beside-head"><h2 id="faq" className="h2">Questions you might have.</h2><p className="mt-4"><More href="/pricing#faq">All the questions</More></p></div>
          <Faq items={ASKED.map((q) => FAQ.find((f) => f.q === q)!)} />
        </div>
      </Tile>

      <Closing full ask="Tell us about one order that gave you trouble.">Describe it on a 15-minute call, and we’ll tell you whether BetterDesk would have helped. You don’t need to send anything first.</Closing>
    </>
  );
}
