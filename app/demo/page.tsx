import { OrderDemo } from "@/components/OrderDemo";
import { Closing, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";

export const metadata = meta(
  "Demo",
  "Try BetterDesk on three made-up orders. Answer the unclear lines, then approve each order yourself.",
  "/demo",
);

export default function Page() {
  return (
    <>
      <Tile tone="sun" className="!pt-[calc(var(--bar)+clamp(2rem,4.5vw,4rem))]">
        <div className="frame">
          <div>
            <h1 className="h2">You’re the order desk.</h1>
            <p className="lead mt-3">Answer the questions, then approve. Nothing here is saved or sent.</p>
          </div>
          <div className="mt-6 md:mt-8"><OrderDemo showLinks full /></div>
        </div>
      </Tile>
      <Closing />
    </>
  );
}
