// Imagens livres de direitos de autor.
// 1) Pexels (se PEXELS_API_KEY existir): licença livre, uso comercial permitido.
// 2) Openverse (sem chave): só fotos CC0 e domínio público, que dispensam atribuição.
// Sem nenhuma das duas, o site usa fundos em degradê.
import { SITE } from "./site";

export type Photo = { src: string; alt: string };

type PexelsResponse = { photos?: { src: { large: string }; alt: string }[] };
type OpenverseResponse = {
  results?: { title: string; thumbnail?: string; url: string }[];
};

async function fromPexels(query: string, count: number): Promise<Photo[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  try {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`,
      {
        headers: { Authorization: key },
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return [];
    const json = (await res.json()) as PexelsResponse;
    return (json.photos ?? []).map((p) => ({ src: p.src.large, alt: p.alt }));
  } catch {
    return [];
  }
}

async function fromOpenverse(query: string, count: number): Promise<Photo[]> {
  try {
    const res = await fetch(
      `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&license=cc0,pdm&aspect_ratio=wide&mature=false&page_size=${count}`,
      {
        headers: { "User-Agent": SITE.userAgent },
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(12000),
      },
    );
    if (!res.ok) return [];
    const json = (await res.json()) as OpenverseResponse;
    return (json.results ?? [])
      .map((r) => ({ src: r.thumbnail ?? r.url, alt: r.title }))
      .filter((p) => p.src);
  } catch {
    return [];
  }
}

export async function getPhotos(queries: string[], perQuery = 4): Promise<Photo[]> {
  const lists = await Promise.all(
    queries.map(async (q) => {
      const pexels = await fromPexels(q, perQuery);
      return pexels.length ? pexels : fromOpenverse(q, perQuery);
    }),
  );
  const seen = new Set<string>();
  return lists.flat().filter((p) => (seen.has(p.src) ? false : (seen.add(p.src), true)));
}
