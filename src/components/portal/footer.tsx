import Link from "next/link";
import { CATEGORIES, SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-16 bg-palette-soft text-white">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/lecythm-white-trim.png" alt={SITE.name} className="h-8 w-auto" />
          <p className="mt-2 text-sm text-white/60">{SITE.tagline}</p>
        </div>
        <nav aria-label="Rodapé" className="flex flex-col gap-2 text-sm">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/categoria/${c.slug}`} className="text-white/80 hover:text-white">
              {c.label}
            </Link>
          ))}
          <Link href="/esporte" className="text-white/80 hover:text-white">Futebol</Link>
          <Link href="/cambio" className="text-white/80 hover:text-white">Câmbio</Link>
        </nav>
        <div className="text-xs leading-relaxed text-white/60">
          <p>
            As notícias são títulos e resumos com ligação para a fonte original, que mantém os
            direitos sobre o seu conteúdo. Ilustrações: Openverse (CC0 e domínio público) e Pexels.
          </p>
          <p className="mt-2">
            Câmbio: Banco Nacional de Angola. Clima: MET Norway. Futebol: TheSportsDB.
          </p>
        </div>
      </div>
    </footer>
  );
}
