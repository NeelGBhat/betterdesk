import { CopyList } from "@/components/CopyList";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRICING, usd } from "@/lib/pricing";

export const metadata = meta(
  "Compare",
  "When typing orders in, your accounting software, a customer portal or another tool is enough, and what to ask before you pay for anything.",
  "/compare",
);

const ROWS: { t: string; when: string; ask: string }[] = [
  { t: "Typing it in", when: "You get a few simple orders a day and the person typing them knows every customer.", ask: "Whether anything gets typed twice, and whether anyone stays late to finish." },
  { t: "What your accounting software already does", when: "You need simple reminders, or somewhere to file receipts. You may be paying for this already.", ask: "What happens when the answer is in an email and the record is in the software. Somebody still has to put the two together." },
  { t: "A customer portal", when: "Your buyers will log in and order standard items themselves.", ask: "How many of them will really use it, and how many orders would still come by email." },
  { t: "Software that reads documents", when: "Your forms look the same every time, and somebody on staff can set it up.", ask: "Who keeps the pack sizes and customer names up to date after the first month." },
  { t: "A larger distribution platform", when: "You want to replace most of your systems, or the vendor you use has one that fits.", ask: "How long the switch takes, who approves what, and the full cost." },
  { t: "BetterDesk", when: "You’re a small team, somebody still does one or more of these jobs by hand, and you want to keep the system you have.", ask: `Whether approved work can get into your system, and whether the numbers work. Orders is ${usd(PRICING.monthlyCents, { whole: true })} a month after a ${usd(PRICING.setupCents, { whole: true })} setup.` },
];

const QUESTIONS = [
  "Can you handle a revised PO? Show me one.",
  "Where does a partial payment appear?",
  "Who keeps the pack sizes and our customers’ names for things up to date?",
  "What would we still do by hand?",
  "What happens if the trial misses our target?",
  "What will it cost in a normal month, and in a busy one?",
];

const NO = [
  "You get fewer than about 10 emailed orders a day and orders are the only problem.",
  "Nobody on your team has time to check what BetterDesk prepares.",
  "You want something that sends, approves or pays without a person.",
  "The person who knows your items is leaving and nobody else can answer questions about them.",
];

export default function Page() {
  return (
    <>
      <PageIntro title="When you don’t need BetterDesk.">
        <p>Sometimes the tools you already have are enough. Here’s when, and what to find out before you pay anyone, including us.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="ways">
        <div className="frame">
          <h2 id="ways" className="sr-only">Six ways to handle the work</h2>
          <ul className="ways-list">
            {ROWS.map((r) => (
              <li key={r.t} data-ours={r.t === "BetterDesk" ? "" : undefined}>
                <h3 className="h3">{r.t}</h3>
                <p><span className="ways-tag">Good enough when</span> {r.when}</p>
                <p className="soft"><span className="ways-tag">Find out first</span> {r.ask}</p>
              </li>
            ))}
          </ul>
          <p className="soft small mid mt-6">These describe types of tools in general. Ask each vendor what theirs does today.</p>
        </div>
      </Tile>
      <Tile tone="sun" aria-labelledby="ask" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="ask" className="h2" data-reveal="rise">Six questions for any vendor.</h2>
            <p className="lead mt-5 max-w-[32rem]">Ask us too. If you can’t get a straight answer to one of them, it’s better to know before you sign.</p>
          </div>
          <div>
            <ol className="ask-list">{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ol>
            <CopyList lines={QUESTIONS} label="Copy the questions" />
          </div>
        </div>
      </Tile>
      <Tile aria-labelledby="no" className="tile-short">
        <div className="frame narrow">
          <h2 id="no" className="h2 mid" data-reveal="rise">When we’d tell you not to buy it.</h2>
          <ul className="grid-rows mt-8 border-y border-rule">{NO.map((n) => <li key={n} className="py-4 text-[1.125rem]">{n}</li>)}</ul>
          <p className="mid mt-6 flex flex-wrap justify-center gap-x-8"><More href="/savings">Estimate the time</More><More href="/products">See the four jobs</More></p>
        </div>
      </Tile>
      <Closing ask="Have you already tried something else?">What did you buy or build, and where did it stop helping? We’ll tell you whether BetterDesk would be any different.</Closing>
    </>
  );
}
