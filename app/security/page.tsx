import Link from "next/link";
import { Closing, FillIn, More, PageIntro, Tile } from "@/components/ui";
import { FOUNDER_NAME, INQUIRY_FORM } from "@/lib/site";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Security",
  "Who approves the work, what goes into a client agreement, what this website does with your details, and what we don’t claim.",
  "/security",
);

const CHECKS = [
  { t: "A person decides", d: "Your team approves each quote, order, bill check and reminder. Approving one never approves the next." },
  { t: "New facts undo an old answer", d: "If a customer changes the order or another receiving slip turns up, the earlier check no longer counts. Somebody looks again." },
  { t: "Unclear means it waits", d: "A missing price, a pack size that doesn’t divide or a payment with no invoice puts the work on hold. A blank is never read as zero." },
  { t: "No money moves", d: "BetterDesk doesn’t pay suppliers, charge customers or post a bill as paid." },
];
const COMMITMENTS = [
  { t: "Separate data", d: "Your records will be kept apart from every other client’s." },
  { t: "Limited access", d: "Only the people who need your data to do the work will be able to reach it." },
  { t: "Agreed deletion dates", d: "We agree in writing how long original files are kept." },
  { t: "Approval first", d: "No order is entered until someone on your team approves it. Your own people send the quotes and the reminders." },
];
const LIMITS = [
  "We haven’t been through an outside security audit, and we don’t hold a security certificate.",
  "We don’t publish an accuracy or uptime figure. For Orders, the accuracy target is agreed with you and tested on your own past orders.",
  "A person can approve something wrong. The check makes a mistake easier to see. It can’t make one impossible.",
  "Which software reads your papers, which other companies handle them and how they’re protected all depend on what we set up for you. Ask for that in writing before you share anything.",
];

export default function Page() {
  return (
    <>
      <PageIntro title="Who checks the work?">
        <p>You do. BetterDesk prepares it and shows what it’s based on. Here’s what that means, what we’d put in an agreement and what we can’t claim.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="checks">
        <div className="frame">
          <h2 id="checks" className="h2 head-copy">How a mistake gets stopped.</h2>
          <dl className="mt-7 border-b border-rule md:mt-10">{CHECKS.map((c) => <div key={c.t} className="fact"><dt>{c.t}</dt><dd>{c.d}</dd></div>)}</dl>
          <p className="mt-5 flex flex-wrap gap-x-8"><More href="/workflows#bills">Hold a bill, then find the second slip</More><More href="/demo#sample-cleaning">Change an order</More></p>
        </div>
      </Tile>
      <Tile tone="sun" aria-labelledby="client" className="tile-short">
        <div className="frame">
          <h2 id="client" className="h2 head-copy" data-reveal="rise">If you become a client.</h2>
          <p className="mt-4 max-w-[42rem]">These four go into your agreement before any work starts. They’re promises about work this website can’t show you, so ask us how each one is kept.</p>
          <dl className="mt-7 border-b border-rule md:mt-10">{COMMITMENTS.map((c) => <div key={c.t} className="fact"><dt>{c.t}</dt><dd>{c.d}</dd></div>)}</dl>
        </div>
      </Tile>
      <Tile aria-labelledby="site" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="site" className="h2">This website.</h2>
            <ul className="grid-rows mt-6 border-y border-rule">
              <li className="py-3.5">The examples use made-up data and don’t accept real orders.</li>
              <li className="py-3.5">The demo and the savings estimates run in your browser. What you choose or type there isn’t sent to us.</li>
              <li className="py-3.5">There’s nowhere here to upload a file or pay for anything.</li>
              <li className="py-3.5">{INQUIRY_FORM ? "What you send in the inquiry form is used only to reply." : "If you email or call, we use what you tell us only to reply."}</li>
            </ul>
          </div>
          <div>
            <h2 className="h2">What we don’t claim.</h2>
            <ul className="grid-rows mt-6 border-y border-rule">{LIMITS.map((l) => <li key={l} className="py-3.5">{l}</li>)}</ul>
          </div>
        </div>
        <div className="frame mt-8"><p>Questions? <Link className="link" href="/contact#call">Ask {FOUNDER_NAME ?? <FillIn what="founder name" />}</Link>, who runs BetterDesk. The <Link className="link" href="/privacy">privacy page</Link> covers this website in more detail.</p></div>
      </Tile>
      <Closing ask="Who approves things where you work?">If the answer is “whoever’s here,” tell us that. We’d want to agree on names before anything is set up.</Closing>
    </>
  );
}
