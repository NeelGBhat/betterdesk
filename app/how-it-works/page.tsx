import { Picture } from "@/components/Picture";
import { Faq } from "@/components/Faq";
import { Walk } from "@/components/Walk";
import { Cards, Closing, More, PageIntro, Tile } from "@/components/ui";
import { BookButton } from "@/components/BookButton";
import { Paper } from "@/components/workflows/Sheet";
import { SAMPLES } from "@/lib/demo/fixtures";
import { AFTER, BEFORE } from "@/lib/pricing";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "How it works",
  "What BetterDesk prepares, what your team checks, how approved work gets into your system, and every step of setup.",
  "/how-it-works",
);

const { bundle, po, from } = SAMPLES.packaging;
const DAY = [
  { q: "Who types what?", a: "If your system accepts direct entry, nobody types the approved lines again. If it doesn’t, a person imports an approved file or types the lines from one screen. We tell you which it is before you sign." },
  { q: "What if something isn’t clear?", a: "The line is marked and the order waits. Someone on your team chooses the right answer, corrects it or asks the customer." },
  { q: "What if something’s wrong?", a: "The person who’s checking corrects it. We look at why it happened and change the setup so it’s less likely to happen again." },
  { q: "How do you measure the time?", a: "We time a normal day before setup, then the same kind of day during the comparison week. The minutes your team spends checking and correcting count too." },
  { q: "What if BetterDesk stops working one morning?", a: "Your customers still email the address they use now, so every order is in your own inbox and your team can type them in the way it does today. Before you sign, ask us who you’d call and how fast we’d answer." },
  { q: "What won’t it do?", a: "It won’t send a quote or a reminder, pay a bill or take a payment. It won’t enter an order your team hasn’t approved." },
];

const steps = (items: readonly { t: string; d: string }[]) => items.map((s) => <li key={s.t}><h3 className="walk-say">{s.t}</h3><p className="walk-tell">{s.d}</p></li>);

export default function Page() {
  return (
    <>
      <PageIntro title="How BetterDesk works." action={<div className="btn-pair"><BookButton large /><More href="#setup">See the setup steps</More></div>} art={<div className="grow"><Picture crop="cartons" sizes="(min-width: 60rem) 52rem, 92vw" alt="Twelve strapped bundles of flat cardboard boxes, and one box folded up beside them." first /></div>}>
        <p>BetterDesk prepares the work and your team approves it. Before anyone relies on it, we run a trial on your own past paperwork.</p>
      </PageIntro>

      <Tile tone="sun" aria-labelledby="one" className="tile-short">
        <div className="frame">
          <h2 id="one" className="h2 mid" data-reveal="rise">What happens to each order.</h2>
          <Cards items={[
            { t: "BetterDesk gets the email", d: <><span className="card-say">Your customers write to the address they use now.</span>Before you sign, we agree on which emails BetterDesk sees and how they get to it.</> },
            { t: "BetterDesk prepares it", d: <><span className="card-say">“{bundle.requested} boxes” becomes {bundle.qty} bundles.</span>The price comes from your list. The line is marked because this customer hasn’t ordered by the box before.</> },
            { t: "Your team checks it", d: <><span className="card-say">Did they want {bundle.qty} bundles of {bundle.perBundle}?</span>Someone says yes, changes it or asks the customer. The order waits until they do.</> },
            { t: "Then it’s entered", d: <><span className="card-say">The approved order goes into your system.</span>How it gets there depends on the system you use. We check that before we quote.</> },
          ]} />
          <p className="soft small mid mt-5">Example with made-up data. {from.replace(/\.$/, "")}, PO <Paper no={po} />.</p>
          <p className="mid mt-1"><More href="/demo#sample-packaging">Open this order in the demo</More></p>
        </div>
      </Tile>

      <Tile id="setup" aria-labelledby="setup-t">
        <div className="frame grid gap-[clamp(4.5rem,9vw,8.5rem)]">
          <Walk title={<h2 id="setup-t" className="h2" data-reveal="rise">Before you sign.</h2>} lead="You don’t pay anything or send us any paperwork until this part is done.">{steps(BEFORE)}</Walk>
          <Walk start={BEFORE.length + 1} title={<h2 className="h2" data-reveal="rise">After you sign.</h2>} lead="How long this takes depends on your item list and your system.">{steps(AFTER)}</Walk>
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="day" className="tile-short">
        <div className="frame narrow">
          <h2 id="day" className="h2 mid" data-reveal="rise">Questions about using it every day.</h2>
          <Faq items={DAY} />
          <p className="mid mt-6 flex flex-wrap justify-center gap-x-8"><More href="/pricing">What it costs</More><More href="/security">What happens to your data</More><More href="/compare">When you don’t need it</More></p>
        </div>
      </Tile>
      <Closing ask="Find out if it would work with your system.">Tell us what you use and how orders get into it now, and we’ll check before you pay for anything.</Closing>
    </>
  );
}
