import { CopyList } from "@/components/CopyList";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { PRICING, usd } from "@/lib/pricing";

export const metadata = meta(
  "Compare",
  "Typing it in, your accounting software, a customer portal, software that reads documents or a larger platform: when each one will do, and what to ask before paying for anything.",
  "/compare",
);

const ways = ["Good enough when", "Look at this first"] as const;
const ROWS: { t: string; when: string; ask: string }[] = [
  { t: "Typing it in", when: "You get a few simple orders a day and the person typing knows every customer.", ask: "How often the same thing is copied twice, and whether anyone stays late to finish." },
  { t: "What your accounting software already does", when: "You need simple reminders, or somewhere to file receipts. You may be paying for this already.", ask: "What happens when the answer is in an email and the record is somewhere else. Who puts the two together?" },
  { t: "A customer portal", when: "Your buyers will log in and order standard items themselves.", ask: "How many will really use it. Count the orders that would still come by email." },
  { t: "Software that reads documents", when: "Your forms look the same every time, and somebody on staff can set up the matching.", ask: "Who looks after pack sizes, customer wording and corrections after the first month." },
  { t: "A larger distribution platform", when: "You want to replace most of your systems, or the vendor you use has one that fits.", ask: "The effort to switch, who approves what, and the full cost next to a smaller job done well." },
  { t: "BetterDesk", when: "You’re a small team with one or more jobs that somebody still does by hand, and you want help setting it up around the system you keep.", ask: `Whether approved work can get into your system, and whether the numbers work. Orders is ${usd(PRICING.monthlyCents, { whole: true })} a month after a ${usd(PRICING.setupCents, { whole: true })} setup.` },
];

const QUESTIONS = [
  "Can you handle a revised PO? Show me one.",
  "Where does a partial payment appear?",
  "Who maintains pack sizes and customer wording?",
  "What is still manual?",
  "What happens if the trial misses our target?",
  "What will it cost in a normal month, and in a busy one?",
];

const NO = [
  "You get fewer than about 10 emailed orders a day and orders are the only problem.",
  "Nobody on your side has time to check what gets prepared. It needs a person.",
  "You want something that sends, approves or pays by itself.",
  "The person who knows your items is leaving and nobody else can answer questions about them.",
];

export default function Page() {
  return (
    <>
      <PageIntro title="Would the tools you already have do the job?">
        <p>Sometimes they would. Here’s when each way of doing this is good enough, and what to find out before you pay anyone, including us.</p>
      </PageIntro>
      <Tile className="!pt-0" aria-labelledby="ways">
        <div className="frame">
          <h2 id="ways" className="sr-only">Six ways to handle the work</h2>
          <table className="compare compare-ways">
            <caption className="sr-only">Six ways to handle the work, and when each is good enough</caption>
            <thead><tr><td />{ways.map((w) => <th key={w} scope="col">{w}</th>)}</tr></thead>
            <tbody>
              {ROWS.map((r) => <tr key={r.t}><th scope="row">{r.t}</th><td data-by={ways[0]}>{r.when}</td><td data-by={ways[1]}>{r.ask}</td></tr>)}
            </tbody>
          </table>
          <p className="soft small mt-4">These are kinds of tools, not products. Check what a vendor offers today with the vendor.</p>
        </div>
      </Tile>
      <Tile tone="sun" aria-labelledby="ask" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="ask" className="h2" data-reveal="rise">Six questions for any vendor.</h2>
            <p className="lead mt-5 max-w-[32rem]">Ask us too. If you can’t get a straight answer to one of them, that’s worth knowing before you sign.</p>
          </div>
          <div>
            <ol className="ask-list">{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ol>
            <CopyList lines={QUESTIONS} label="Copy the questions" />
          </div>
        </div>
      </Tile>
      <Tile aria-labelledby="no" className="tile-short">
        <div className="frame halves">
          <div>
            <h2 id="no" className="h2" data-reveal="rise">When we’d tell you no.</h2>
            <p className="mt-5 max-w-[32rem]">Paying for setup and then not using it is worse than doing nothing.</p>
          </div>
          <div>
            <ul className="grid-rows border-y border-rule">{NO.map((n) => <li key={n} className="py-3.5">{n}</li>)}</ul>
            <p className="mt-5 flex flex-wrap gap-x-8"><More href="/savings">Estimate the time</More><More href="/products">See the four jobs</More></p>
          </div>
        </div>
      </Tile>
      <Closing ask="What have you already tried?">Tell us what you bought or built and where it stopped helping. We may be able to say whether the tool or the setup was the problem.</Closing>
    </>
  );
}
