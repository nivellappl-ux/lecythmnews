import Link from "next/link";
import { timeAgo, type Article } from "@/lib/news";
import { CATEGORIES } from "@/lib/site";

const GRADIENTS: Record<string, string> = {
  angola: "from-[#c40000] to-[#140000]",
  business: "from-[#8f0a0a] to-[#140000]",
  africa: "from-[#ff3d1a] to-[#4a0606]",
  mundo: "from-[#4a0606] to-[#c40000]",
};

export function Thumb({ article, className = "" }: { article: Article; className?: string }) {
  const label = CATEGORIES.find((c) => c.slug === article.category)?.label ?? "";
  return (
    <div className={`relative overflow-hidden rounded-lg bg-[#140000] ${className}`}>
      {/* O degradê fica por baixo: se a foto falhar ou demorar, o cartão continua bonito. */}
      <div
        className={`absolute inset-0 grid place-items-end bg-gradient-to-br p-3 ${GRADIENTS[article.category]}`}
      >
        <span className="text-xs font-extrabold uppercase tracking-wider text-white/80">{label}</span>
      </div>
      {article.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.image.src}
          alt=""
          loading="lazy"
          className="zoom-img absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function ArticleCard({ article, index = 0 }: { article: Article; index?: number }) {
  return (
    <Link
      href={`/noticia/${article.id}`}
      className="card reveal block"
      style={{ "--i": index } as React.CSSProperties}
    >
      <Thumb article={article} className="aspect-[16/10]" />
      <h3 className="card-title mt-3 text-base font-bold leading-snug transition-colors">
        {article.title}
      </h3>
      {article.summary && <p className="mt-1 line-clamp-2 text-sm text-zinc-600">{article.summary}</p>}
      <p className="mt-1.5 text-xs text-zinc-500">
        {article.source} · {timeAgo(article.date)}
      </p>
    </Link>
  );
}

export function ArticleRow({ article, rank }: { article: Article; rank: number }) {
  return (
    <Link
      href={`/noticia/${article.id}`}
      className="card reveal flex gap-4 border-b border-zinc-200 py-4 first:pt-0 last:border-0"
      style={{ "--i": rank } as React.CSSProperties}
    >
      <span className="w-6 shrink-0 text-3xl font-extrabold leading-none text-[var(--brand)]">{rank}</span>
      <span>
        <span className="card-title block text-base font-bold leading-snug transition-colors">
          {article.title}
        </span>
        <span className="mt-1 block text-xs text-zinc-500">
          {article.source} · {timeAgo(article.date)}
        </span>
      </span>
    </Link>
  );
}
