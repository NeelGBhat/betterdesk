import Link from "next/link";
import { BookButton } from "./BookButton";
import { NAV, SITE_NAME } from "@/lib/site";

export function Header() {
  return (
    <header className="border-b border-rule">
      <div className="frame flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link href="/" className="mr-auto py-2 text-[1.35rem] font-bold tracking-tight text-ink no-underline">
          {SITE_NAME}
        </Link>
        <div className="order-3 w-full md:order-none md:w-auto">
          <nav aria-label="Main">
            <ul className="-mx-2 flex flex-wrap items-center gap-x-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="inline-flex min-h-11 items-center px-2 font-medium text-ink underline-offset-4 hover:underline">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <BookButton small />
      </div>
    </header>
  );
}
