import Link from "next/link";
import { getArticles } from "@/lib/news";
import { getUpcoming, getResults } from "@/lib/football";
import { CATEGORIES } from "@/lib/site";
import { ArticleCard, ArticleRow, Thumb } from "@/components/portal/article-card";
import { MatchStrip } from "@/components/portal/matches";
import { RadarSection } from "@/components/portal/radar-section";

export const revalidate = 600;

export default async function Home() {
  const [articles, upcoming, results] = await Promise.all([
    getArticles(),
    getUpcoming(),
    getResults(),
  ]);
  const [lead, ...rest] = articles;
  const top = rest.slice(0, 6);
  const mostRead = rest.slice(0, 5);

  return (
    <main className="mx-auto max-w-[1280px] space-y-12 px-4 pt-8">
      {lead ? (
        <section className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            <Link href={`/noticia/${lead.id}`} className="card reveal grid gap-6 md:grid-cols-2 lg:block">
              <Thumb article={lead} className="aspect-[16/9] lg:hidden" />
              <div>
                <h1 className="card-title text-3xl font-bold leading-tight tracking-tight transition-colors lg:text-5xl lg:leading-[1.15]">
                  {lead.title}
                </h1>
                {lead.summary && <p className="mt-4 text-lg text-zinc-600">{lead.summary}</p>}
                <p className="mt-3 text-sm text-zinc-500">{lead.source}</p>
              </div>
            </Link>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {top.map((a, i) => (
                <ArticleCard key={a.id} article={a} index={i + 1} />
              ))}
            </div>
          </div>
          <aside>
            <h2 className="section-title">mais recentes</h2>
            <div className="mt-4">
              {mostRead.map((a, i) => (
                <ArticleRow key={a.id} article={a} rank={i + 1} />
              ))}
            </div>
          </aside>
        </section>
      ) : (
        <p className="py-20 text-center text-zinc-500">As notícias estão temporariamente indisponíveis.</p>
      )}

      <RadarSection />

      <section>
        <div className="flex items-end justify-between">
          <h2 className="section-title flex-1">futebol</h2>
          <Link href="/esporte" className="ml-4 pb-1 text-xs font-extrabold uppercase text-[var(--brand)]">
            ver todos →
          </Link>
        </div>
        <div className="mt-4 space-y-4">
          <MatchStrip matches={upcoming} />
          <MatchStrip matches={results} />
        </div>
      </section>

      {CATEGORIES.map((c) => {
        const list = articles.filter((a) => a.category === c.slug).slice(0, 4);
        if (!list.length) return null;
        return (
          <section key={c.slug}>
            <div className="flex items-end justify-between">
              <h2 className="section-title flex-1">{c.label}</h2>
              <Link href={`/categoria/${c.slug}`} className="ml-4 pb-1 text-xs font-extrabold uppercase text-[var(--brand)]">
                ver todos →
              </Link>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((a, i) => (
                <ArticleCard key={a.id} article={a} index={i} />
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
