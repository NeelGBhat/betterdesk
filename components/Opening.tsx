import { Picture } from "./Picture";
import { Buttons } from "./ui";
import { SAMPLES } from "@/lib/demo/fixtures";

const { from, revision, po } = SAMPLES.cleaning;

/**
 * The desk from above, early in the morning. Eight boxes are on it. The words are real text and the pictures lie on the page's own paper.
 * As the page starts to move, the two boxes from the second email are set down beside the rest. Browsers that can't do that show all ten.
 */
export function Opening() {
  return (
    <section className="tile light open" data-tone="light">
      <div className="open-in">
        <div className="open-words">
          <p className="open-who">For wholesale distributors</p>
          <h1 className="open-head print">Less time <br />retyping orders. <br />More time <br />getting them out.</h1>
          <p className="open-lead">BetterDesk helps your team prepare quotes, enter orders, check supplier bills and follow up on unpaid invoices. Start with one job or bring us all four.</p>
          <div className="open-do"><Buttons demoHref="#demo" /></div>
          <p className="open-setup soft">We set it up around your item list and the way your staff work.</p>
        </div>
        <div className="open-art">
          <Picture crop="down" phone="down_phone" narrow="(max-width: 63.99rem)" sizes="(min-width: 100rem) 55rem, 55vw" phoneSizes="(min-width: 40rem) 32rem, 88vw" alt="Eight boxes of gloves stacked on a desk in low morning sun, and two more beside them." first />
          <span className="open-two" aria-hidden="true">
            <Picture crop="down_shade" phone="down_phone_shade" narrow="(max-width: 63.99rem)" sizes="(min-width: 100rem) 14rem, 14vw" phoneSizes="(min-width: 40rem) 9rem, 30vw" alt="" soon />
            <Picture crop="down_two" phone="down_phone_two" narrow="(max-width: 63.99rem)" sizes="(min-width: 100rem) 28rem, 28vw" phoneSizes="(min-width: 40rem) 17rem, 46vw" alt="" soon />
          </span>
        </div>
        {/* The same email is in the example below, so it is read out once, there. */}
        <div className="open-slip" aria-hidden="true">
          <p className="open-from">{from.replace(/\.$/, "")}, by email this morning</p>
          <p className="open-say">“{revision.ask}”</p>
          <p className="open-was">Yesterday they ordered {revision.was}.</p>
          <p className="open-po num">PO {po}</p>
        </div>
      </div>
    </section>
  );
}
