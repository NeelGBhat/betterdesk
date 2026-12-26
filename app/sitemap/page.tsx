import Link from "next/link";
import { PageIntro, Tile } from "@/components/ui";
import { meta } from "@/lib/meta";
import { GROUPS, ROUTES } from "@/lib/routes";

export const metadata = meta("Site map", "Every page on the BetterDesk website, in five groups.", "/sitemap");

export default function Page() {
  return (
    <>
      <PageIntro title="Every page, in one place." />
      <Tile className="!pt-0">
        <div className="frame map">
          {GROUPS.map((g) => (
            <section key={g} aria-labelledby={`g-${g.toLowerCase().replaceAll(" ", "-")}`}>
              <h2 id={`g-${g.toLowerCase().replaceAll(" ", "-")}`} className="h3">{g}</h2>
              <ul>
                {ROUTES.filter((r) => r.group === g).map((r) => (
                  <li key={r.path}>
                    {r.path === "/sitemap" ? <b aria-current="page">{r.name}</b> : <Link className="link" href={r.path}>{r.name}</Link>}
                    <span className="soft">{r.about}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Tile>
    </>
  );
}
