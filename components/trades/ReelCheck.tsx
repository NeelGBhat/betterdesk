"use client";

import { Paper, Row } from "../workflows/Sheet";
import { AskOne } from "./AskOne";
import { REEL, reelsFor, type RunAnswer } from "@/lib/trades";

const names = (a: RunAnswer) => reelsFor(REEL.feet, REEL.reels, a).map((r) => `${r.count} × ${r.length} ft`);
const Result = ({ a, children }: { a: RunAnswer; children: React.ReactNode }) => {
  const fit = names(a);
  return (
    <>
      <h4 className="cell-name"><Paper no={REEL.sku} /> <span className="font-normal">{REEL.theirs}</span></h4>
      <dl className="paper">
        <Row label="They need" value={`${REEL.feet} ft`} />
        <Row label="On the sample list" value={REEL.reels.map((r) => `${r} ft`).join(" and ")} />
        <Row total ask={!fit.length} label="Could be quoted" value={fit.length ? fit.map((f, i) => <span key={f} className="block">{i > 0 && <span className="soft">or </span>}{f}</span>) : "Not yet"} />
      </dl>
      <div className="verdict">{children}</div>
    </>
  );
};

export function ReelCheck() {
  return (
    <AskOne<RunAnswer>
      name="reel-check" from={REEL.from} email={REEL.email}
      question="Does it have to be one continuous length?"
      why={<p>Two 250 ft reels make 500 ft on paper. If the cable runs through one conduit with no splice, they’re no use to this customer.</p>}
      legend="What does the customer say?"
      waiting={<Result a="unknown"><p><b>Nothing to quote yet.</b> The email doesn’t say, so somebody has to ask.</p></Result>}
      answers={[
        { id: "yes", label: "Yes, one run", said: "One 500 ft reel. Two short reels are left out.", show: <Result a="yes"><p><b>One long reel.</b> The two short ones are left out. Your team still checks that there’s a full reel on the shelf, or a longer one to cut it from, and what it costs.</p></Result> },
        { id: "no", label: "No, two pieces will do", said: "Two 250 ft reels or one 500 ft reel. A person picks.", show: <Result a="no"><p><b>Either would do.</b> Your team picks, because only they know what’s in stock and what each one costs.</p></Result> },
        { id: "unknown", label: "They didn’t say", said: "On hold. Here is a draft question. Not sent.", show: <Result a="unknown"><p><b>On hold.</b> A draft question for somebody to send:</p><p className="draft">“Do you need the 500 ft in one continuous length, or can it be two reels of 250?”</p></Result> },
      ]}
    />
  );
}
