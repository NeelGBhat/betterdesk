import Link from "next/link";
import { Cards, Closing, FillIn, More, PageIntro, Tile } from "@/components/ui";
import { FOUNDER_NAME, INQUIRY_FORM } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Security",
  "Who approves the work, what we’d put in your agreement, what this website does with your details, and what we can’t promise.",
  "/security",
);

const CHECKS = [
  { t: "A person decides", d: "Your team approves each quote, order, bill and reminder separately." },
  { t: "Changes get checked again", d: "If a customer changes an order or another receiving slip turns up, the earlier approval no longer counts and it has to be checked again." },
  { t: "Anything unclear waits", d: "If a price is missing, a quantity doesn’t fill whole packs or a payment has no invoice number, the work stays on hold until your team sorts it out." },
  { t: "BetterDesk doesn’t move money", d: "It doesn’t pay suppliers, charge customers or mark a bill as paid." },
];
const COMMITMENTS = [
  { t: "Which emails it sees", d: "Before you sign, we agree on which emails BetterDesk gets and how they reach it." },
  { t: "Separate data", d: "Your records will be kept apart from any other client’s." },
  { t: "Limited access", d: "Only the people who need your data to do the work will be able to see it." },
  { t: "Agreed deletion dates", d: "We agree in writing how long original files are kept." },
  { t: "Approval first", d: "No order is entered until someone on your team approves it. Your own people send the quotes and the reminders." },
];
const LIMITS = [
  "We haven’t been through an outside security audit, and we don’t hold a security certificate.",
  "We don’t publish an accuracy or uptime figure. For Orders, the accuracy target is agreed with you and tested on your own past orders.",
  "A person can still approve something that’s wrong. The check makes mistakes easier to see, but it can’t catch every one.",
  "Which software reads your paperwork, which other companies handle it and how it’s protected depend on what we set up for you. Ask for that in writing before you share anything.",
];

export default function Page() {
  return (
    <>
      <PageIntro title="Your team approves everything.">
        <p>BetterDesk prepares the work and shows where each answer came from. Nothing is entered or sent until a person on your team says so.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="checks">
        <div className="frame">
          <h2 id="checks" className="h2 mid">How mistakes get caught.</h2>
          <Cards items={CHECKS} />
          <p className="mt-6 flex flex-wrap justify-center gap-x-8"><More href="/workflows#bills">Try it with a supplier’s bill</More><More href="/demo#sample-cleaning">Try it with a changed order</More></p>
        </div>
      </Tile>
      <Tile tone="sun" aria-labelledby="client" className="tile-short">
        <div className="frame">
          <h2 id="client" className="h2 mid" data-reveal="rise">What we’d put in your agreement.</h2>
          <p className="lead mid mt-4">These are agreed in writing before any work starts. Ask us how we’d keep each one.</p>
          <Cards items={COMMITMENTS} />
        </div>
      </Tile>
      <Tile aria-labelledby="site" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="site" className="h3 !text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">This website.</h2>
            <ul className="grid-rows mt-6 border-y border-rule">
              <li className="py-3.5">The examples use made-up data and don’t accept real orders.</li>
              <li className="py-3.5">The demo and the savings estimates run in your browser. What you choose or type there isn’t sent to us.</li>
              <li className="py-3.5">There’s nowhere here to upload a file or pay for anything.</li>
              <li className="py-3.5">{INQUIRY_FORM ? "What you send in the inquiry form is used only to reply." : "If you email or call, we use what you tell us only to reply."}</li>
            </ul>
          </div>
          <div>
            <h2 className="h3 !text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)]">What we can’t promise.</h2>
            <ul className="grid-rows mt-6 border-y border-rule">{LIMITS.map((l) => <li key={l} className="py-3.5">{l}</li>)}</ul>
          </div>
        </div>
        <div className="frame mid mt-10"><p>Questions? <Link className="link" href="/contact#call">Ask {FOUNDER_NAME ?? <FillIn what="founder name" />}</Link>, who runs BetterDesk. The <Link className="link" href="/privacy">privacy page</Link> covers this website in more detail.</p></div>
      </Tile>
      <Closing ask="Ask us about your data before you share any.">We’ll put the answers in writing, so you can show them to whoever looks after your computers.</Closing>
    </>
  );
}
