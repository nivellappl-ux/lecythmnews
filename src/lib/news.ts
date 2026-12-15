// Notícias por RSS. O texto completo só é mostrado no site para fontes com licença
// aberta (open: true, ex.: Agência Brasil, CC BY 3.0 BR), sempre com o crédito.
// Das restantes guardamos título e resumo curto. Nunca copiamos as imagens dos
// editores: as ilustrações vêm de um banco de imagens livre (ver images.ts).
import { createHash } from "node:crypto";
import { CATEGORIES, SITE, type CategorySlug } from "./site";
import { getPhotos, type Photo } from "./images";

export type Article = {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: string;
  date: string;
  category: CategorySlug;
  image: Photo | null;
  open: boolean;
};

type Feed = { url: string; source: string; category: CategorySlug; open?: boolean };

const makeId = (url: string) => createHash("sha1").update(url).digest("hex").slice(0, 12);

const gnews = (q: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-AO&gl=AO&ceid=AO:pt-419`;

// Para adicionar ou trocar fontes, edite esta lista.
const FEEDS: Feed[] = [
  { url: gnews("Angola"), source: "Google Notícias", category: "angola" },
  { url: gnews("Angola economia OR kwanza OR petróleo"), source: "Google Notícias", category: "business" },
  { url: "https://agenciabrasil.ebc.com.br/rss/economia/feed.xml", source: "Agência Brasil (CC BY 3.0 BR)", category: "business", open: true },
  { url: "https://news.un.org/feed/subscribe/pt/news/region/africa/feed/rss.xml", source: "ONU News", category: "africa" },
  { url: "https://agenciabrasil.ebc.com.br/rss/internacional/feed.xml", source: "Agência Brasil (CC BY 3.0 BR)", category: "mundo", open: true },
];

const ENTITIES: Record<string, string> = {
  "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#039;": "'", "&apos;": "'", "&nbsp;": " ",
};

export function clean(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&(amp|lt|gt|quot|apos|nbsp|#039);/g, (m) => ENTITIES[m] ?? m)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? clean(m[1]) : "";
}

function summarize(text: string, max = 180): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}

async function readFeed(feed: Feed): Promise<Omit<Article, "image">[]> {
  try {
    const res = await fetch(feed.url, {
      headers: { "User-Agent": SITE.userAgent, "Accept-Encoding": "gzip" },
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? [];
    return items.slice(0, 12).map((it, i) => {
      let title = tag(it, "title");
      let source = feed.source;
      const publisher = tag(it, "source");
      if (publisher) source = publisher;
      // Google Notícias termina o título com " - Publicação"
      const dash = title.lastIndexOf(" - ");
      if (feed.url.includes("news.google.com") && dash > 0) {
        source = title.slice(dash + 3);
        title = title.slice(0, dash);
      }
      const desc = feed.url.includes("news.google.com") ? "" : summarize(tag(it, "description"));
      const link = tag(it, "link") || tag(it, "guid");
      return {
        id: makeId(link || `${feed.category}-${i}`),
        title,
        summary: desc,
        url: link,
        source,
        date: new Date(tag(it, "pubDate") || Date.now()).toISOString(),
        category: feed.category,
        open: Boolean(feed.open),
      };
    });
  } catch {
    return [];
  }
}

export async function getArticles(category?: CategorySlug): Promise<Article[]> {
  const feeds = category ? FEEDS.filter((f) => f.category === category) : FEEDS;
  const lists = await Promise.all(feeds.map(readFeed));

  const seen = new Set<string>();
  const unique = lists
    .flat()
    .filter((a) => {
      const key = a.title.toLowerCase().slice(0, 60);
      if (!a.title || !a.url || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const photos: Record<string, Photo[]> = {};
  await Promise.all(
    CATEGORIES.map(async (c) => {
      photos[c.slug] = await getPhotos(c.queries);
    }),
  );
  const used: Record<string, number> = {};
  return unique.map((a) => {
    const pool = photos[a.category] ?? [];
    const n = used[a.category] ?? 0;
    used[a.category] = n + 1;
    return { ...a, image: pool.length ? pool[n % pool.length] : null };
  });
}

export function timeAgo(iso: string): string {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `há ${mins} min`;
  const h = Math.round(mins / 60);
  if (h < 24) return `há ${h} h`;
  return `há ${Math.round(h / 24)} d`;
}

export async function getArticleById(id: string): Promise<Article | null> {
  const all = await getArticles();
  return all.find((a) => a.id === id) ?? null;
}

export type BodyBlock = { type: "p" | "h2" | "li"; text: string };

const SKIP = /whatsapp|siga o canal|leia também|saiba mais|receba as notícias|inscreva-se/i;

// Texto completo, só para fontes com licença aberta (Agência Brasil, CC BY 3.0 BR).
export async function getArticleBody(article: Article): Promise<BodyBlock[] | null> {
  if (!article.open || !article.url.includes("agenciabrasil.ebc.com.br")) return null;
  try {
    const res = await fetch(article.url, {
      headers: { "User-Agent": SITE.userAgent },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const start = html.indexOf('class="conteudo-noticia"');
    if (start < 0) return null;
    let end = html.indexOf("noticias-relacionadas", start);
    if (end < 0) end = html.indexOf("</article>", start);
    const chunk = html.slice(start, end > start ? end : start + 60000);
    const blocks: BodyBlock[] = [];
    for (const m of chunk.matchAll(/<(p|h2|h3|li)[^>]*>([\s\S]*?)<\/\1>/gi)) {
      const text = clean(m[2]);
      if (text.length < 2 || SKIP.test(text)) continue;
      const tagName = m[1].toLowerCase();
      blocks.push({ type: tagName === "p" ? "p" : tagName === "li" ? "li" : "h2", text });
    }
    return blocks.length ? blocks.slice(0, 60) : null;
  } catch {
    return null;
  }
}
