import { LeafScene } from "./LeafScene";
import { Picture } from "./Picture";
import { Buttons } from "./ui";

/**
 * The opening of the nursery page. One wide sheet of paper: the words are real text, and the picture lies over them, clear except for the goods and the shade
 * they throw. The leaves that later leave the tree are a second small picture, so the tree is whole before, and without, any script.
 */
export function Hero() {
  return (
    <section className="tile light hero" data-tone="light">
      <div className="poster">
        <div className="poster-words">
          <p className="poster-who">For wholesale nurseries</p>
          <h1 className="poster-head print">Enter plant orders without retyping them.</h1>
          <p className="poster-lead">Your customers write “lavender 1 gal” and your list says LAV-01. BetterDesk matches the plants and sizes, and your team approves every order.</p>
          <div className="poster-do"><Buttons demoHref="#try" demo="Try Dana’s order" /></div>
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
