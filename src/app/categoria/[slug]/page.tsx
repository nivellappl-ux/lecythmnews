import { notFound } from "next/navigation";
import { getArticles } from "@/lib/news";
import { CATEGORIES } from "@/lib/site";
import { ArticleCard } from "@/components/portal/article-card";

export const revalidate = 600;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const articles = await getArticles(category.slug);
  return (
    <main className="mx-auto max-w-[1280px] px-4 pt-8">
      <h1 className="section-title">{category.label}</h1>
      {articles.length ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((a, i) => (
            <ArticleCard key={a.id} article={a} index={i % 8} />
          ))}
        </div>
      ) : (
        <p className="py-16 text-center text-zinc-500">Sem notícias disponíveis neste momento.</p>
      )}
    </main>
  );
}
