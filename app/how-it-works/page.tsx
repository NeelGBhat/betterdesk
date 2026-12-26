import { Picture } from "@/components/Picture";
import { Closing, More, PageIntro, Tile } from "@/components/ui";
import { BookButton } from "@/components/BookButton";
import { Paper } from "@/components/workflows/Sheet";
import { SAMPLES } from "@/lib/demo/fixtures";
import { AFTER, BEFORE } from "@/lib/pricing";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "How it works",
  "What happens from the first call to the week you compare: what we prepare, what your team checks and how approved work gets into your system.",
  "/how-it-works",
);

const { bundle, po, from } = SAMPLES.packaging;
const FACTS = [
  { t: "Who types what", d: "If your system can take a direct entry, nobody types the clear parts again. If it can’t, a person imports an approved file or enters the approved lines from one screen. We tell you which one it is before you sign." },
  { t: "When something isn’t clear", d: "The line is marked and stays where it is. Someone on your team picks, corrects or asks the customer. BetterDesk doesn’t guess for them." },
  { t: "When something’s wrong", d: "Your reviewer corrects it. We look at why it happened and change the setup to make it less likely." },
  { t: "How the time is measured", d: "We time a normal day before setup, then the same kind of day during the comparison week. Checking and corrections count as time spent." },
  { t: "What it never does", d: "Send a quote or a reminder, pay a bill or take a payment. It never enters an order your team hasn’t approved." },
];

const Steps = ({ items, from: start }: { items: readonly { t: string; d: string }[]; from: number }) => (
  <ol className="walkway" start={start}>
    {items.map((s, i) => <li key={s.t}><span className="walk-no num" aria-hidden="true">{start + i}</span><div><h3 className="h3">{s.t}</h3><p>{s.d}</p></div></li>)}
  </ol>
);

export default function Page() {
  return (
    <>
      <PageIntro title="What happens after you say yes?" action={<div className="btn-pair"><BookButton large /><More href="#setup">See the steps</More></div>}>
        <p>First we find out whether it can work with the system you have. Then you see it handle your own past paperwork, before anybody relies on it.</p>
      </PageIntro>

      <Tile tone="sun" aria-labelledby="one" className="tile-short">
        <div className="frame">
          <h2 id="one" className="h2 head-copy">Three hundred boxes, and who does what.</h2>
          <p className="soft mt-3">Example with made-up data. {from.replace(/\.$/, "")}, PO <Paper no={po} />.</p>
          <div className="roles">
            <div className="role">
              <h3 className="role-name">What we prepare</h3>
              <p className="mail-says">“{bundle.requested} boxes” becomes {bundle.qty} bundles of <Paper no={bundle.code} />.</p>
              <p className="soft">The price comes from your list. The line is marked, because the customer counted in one unit and you sell in another.</p>
            </div>
            <div className="role">
              <h3 className="role-name">What you check</h3>
              <p className="mail-says">{bundle.qty} × {bundle.perBundle} is {bundle.requested}. Did they mean boxes?</p>
              <p className="soft">Someone on your team says yes, changes it or asks. The order can’t be approved while that question is open.</p>
            </div>
            <div className="role">
              <h3 className="role-name">What happens next</h3>
              <p className="mail-says">A person approves. Then it’s entered.</p>
              <p className="soft">How it’s entered depends on your system. We’ll check how approved work can get into your system before we quote.</p>
            </div>
          </div>
          <p className="mt-5"><More href="/demo#sample-packaging">Do this check yourself</More></p>
        </div>
      </Tile>

      <Tile id="setup" aria-labelledby="setup-t" className="tile-short">
        <div className="frame ways">
          <div>
            <h2 id="setup-t" className="h2">Before you sign.</h2>
            <p className="soft mt-3 max-w-[24rem]">Nothing is charged and nothing is collected until this part is done.</p>
          </div>
          <Steps items={BEFORE} from={1} />
          <div>
            <h2 className="h2">Before anyone relies on it.</h2>
            <p className="soft mt-3 max-w-[24rem]">How long this takes depends on your item list and your system.</p>
            <div className="way-art"><Picture crop="cartons" sizes="(min-width: 60rem) 24rem, 60vw" alt="" /></div>
          </div>
          <Steps items={AFTER} from={BEFORE.length + 1} />
        </div>
      </Tile>

      <Tile tone="sun" aria-labelledby="day" className="tile-short">
        <div className="frame">
          <h2 id="day" className="h2 head-copy" data-reveal="rise">On a normal day.</h2>
          <dl className="mt-7 border-b border-rule md:mt-10">{FACTS.map((f) => <div key={f.t} className="fact"><dt>{f.t}</dt><dd>{f.d}</dd></div>)}</dl>
          <p className="mt-5 flex flex-wrap gap-x-8"><More href="/pricing">What it costs</More><More href="/workflows">Follow one order through</More><More href="/savings">Estimate the time</More><More href="/compare">Compare it with what you have</More><More href="/security">Who checks the work</More></p>
        </div>
      </Tile>
      <Closing ask="What would you want to test first?">Think of the order, bill or reply your team argues about. That’s a good one to put in the test.</Closing>
    </>
  );
}
