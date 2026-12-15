import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBody, getArticleById, getArticles } from "@/lib/news";
import { CATEGORIES } from "@/lib/site";
import { ArticleCard, ArticleRow, Thumb } from "@/components/portal/article-card";
import { BackButton } from "@/components/portal/back-button";

export const revalidate = 900;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticleById(id);
  return article
    ? { title: article.title, description: article.summary || article.title }
    : { title: "Notícia não encontrada" };
}

function longDate(iso: string): string {
  return new Intl.DateTimeFormat("pt-AO", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Africa/Luanda",
  }).format(new Date(iso));
}

export default async function NoticiaPage({ params }: Props) {
  const { id } = await params;
  const article = await getArticleById(id);
  if (!article) notFound();

  const [body, all] = await Promise.all([getArticleBody(article), getArticles()]);
  const category = CATEGORIES.find((c) => c.slug === article.category);
  const others = all.filter((a) => a.id !== article.id);
  const sameCategory = others.filter((a) => a.category === article.category);
  const more = (sameCategory.length >= 4 ? sameCategory : others).slice(0, 4);
  const sidebar = others.slice(0, 6);

  return (
    <main className="mx-auto max-w-[1280px] px-4 pt-6">
      <div className="flex items-center justify-between gap-4">
        <BackButton label="Voltar às notícias" />
        <Link
          href={`/categoria/${article.category}`}
          className="text-xs font-extrabold uppercase tracking-wider text-[var(--red)]"
        >
          {category?.label}
        </Link>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="reveal">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl lg:leading-[1.12]">
            {article.title}
          </h1>
          <p className="mt-4 text-sm text-zinc-500">
            {longDate(article.date)} · {article.source}
          </p>

          <Thumb article={article} className="mt-6 aspect-[16/9]" />

          {article.summary && !body && (
            <p className="mt-8 text-xl leading-relaxed text-zinc-700">{article.summary}</p>
          )}

          {body ? (
            <div className="prose-news mt-2">
              {body.map((b, i) =>
                b.type === "h2" ? (
                  <h2 key={i} className="mt-10 text-2xl font-extrabold text-[var(--black-red)]">
                    {b.text}
                  </h2>
                ) : b.type === "li" ? (
                  <p key={i} className="!mt-2 pl-5 before:mr-2 before:text-[var(--red)] before:content-['•']">
                    {b.text}
                  </p>
                ) : (
                  <p key={i}>{b.text}</p>
                ),
              )}
            </div>
          ) : (
            <p className="mt-6 rounded-xl border border-zinc-200 bg-white p-4 text-sm text-zinc-600">
              Esta notícia foi publicada por <strong>{article.source}</strong>. O texto completo
              pertence ao editor, por isso aqui mostramos apenas o título e o resumo.
            </p>
          )}

          <p className="mt-10 border-t border-zinc-200 pt-4 text-xs text-zinc-500">
            Fonte: {article.source}
            {article.open && " · Texto reproduzido sob licença Creative Commons Atribuição 3.0 Brasil."}{" "}
            <a href={article.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-[var(--red)]">
              Publicação original
            </a>
            . Imagem ilustrativa de banco de imagens livre.
          </p>
        </article>

        <aside>
          <h2 className="section-title">mais recentes</h2>
          <div className="mt-4">
            {sidebar.map((a, i) => (
              <ArticleRow key={a.id} article={a} rank={i + 1} />
            ))}
          </div>
        </aside>
      </div>

      <section className="mt-16">
        <h2 className="section-title">outras notícias</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {more.map((a, i) => (
            <ArticleCard key={a.id} article={a} index={i} />
          ))}
        </div>
        <div className="mt-8">
          <BackButton label="Voltar às notícias" />
        </div>
      </section>
    </main>
  );
}
