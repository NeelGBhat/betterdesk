import { LeafScene } from "./LeafScene";
import { Picture } from "./Picture";
import { Buttons } from "./ui";

/**
 * The opening. One wide sheet of paper: the words are real text, and the picture lies over them, clear except for the goods and the shade
 * they throw. The leaves that later leave the tree are a second small picture, so the tree is whole before, and without, any script.
 */
export function Hero() {
  return (
    <section className="tile light hero" data-tone="light">
      <div className="poster">
        <div className="poster-words">
          <p className="poster-who">A new service for small wholesalers.</p>
          <h1 className="poster-head print">Stop retyping <br />emailed orders.</h1>
          <p className="poster-lead">BetterDesk reads each order, matches it to your item codes and gets it ready for your system. Your team approves every one.</p>
          <div className="poster-do"><Buttons demoHref="#demo" /></div>
        </div>
        <div className="poster-art" data-stage>
          <Picture crop="hero" phone="hero_phone" narrow="(max-width: 63.99rem)" sizes="(min-width: 100rem) 100rem, 100vw" phoneSizes="(min-width: 40rem) 40rem, 100vw" alt="A red Japanese maple in a wooden box, in low morning sun, with a pot of lavender and other everyday wholesale goods beside it." first />
          <span className="poster-loose"><Picture crop="hero_loose" phone="hero_phone_loose" narrow="(max-width: 63.99rem)" sizes="(min-width: 100rem) 100rem, 100vw" phoneSizes="(min-width: 40rem) 40rem, 100vw" alt="" soon /></span>
          <LeafScene />
          <p className="match"><span className="match-say">“lavender 1 gal”</span> <span className="sr-only">is </span><b className="num" translate="no">LAV-01</b></p>
        </div>
      </div>
    </section>
  );
}
