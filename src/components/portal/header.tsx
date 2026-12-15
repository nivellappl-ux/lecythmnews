import Link from "next/link";
import { CATEGORIES, NAV_EXTRA, SITE } from "@/lib/site";
import { RatesBar } from "./rates-bar";
import { Nav } from "./nav";

export function Header() {
  const items = [
    { href: "/", label: "Início" },
    ...CATEGORIES.map((c) => ({ href: `/categoria/${c.slug}`, label: c.label })),
    ...NAV_EXTRA,
  ];
  return (
    <header className="sticky top-0 z-40">
      <div className="nav-shell bg-palette relative text-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center px-4">
          <Link href="/" aria-label={`${SITE.name} — início`} className="flex shrink-0 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/lecythm-white-trim.png"
              alt={SITE.name}
              width={1878}
              height={489}
              className="h-7 w-auto md:h-8"
            />
          </Link>
          <Nav items={items} />
        </div>
        <div className="glow-line" />
      </div>
      <RatesBar />
    </header>
  );
}
