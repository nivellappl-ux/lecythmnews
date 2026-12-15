// Identidade do portal. Troque aqui o nome, o slogan e o contacto.
export const SITE = {
  name: "lecythm",
  tagline: "Notícias, câmbio e desporto em tempo real",
  userAgent: "lecythm/1.0 (contacto: defina-um-email-no-site.ts)",
};

export type CategorySlug = "angola" | "business" | "africa" | "mundo";

export const CATEGORIES: { slug: CategorySlug; label: string; queries: string[] }[] = [
  { slug: "angola", label: "Angola", queries: ["Luanda", "Angola", "Angola paisagem", "Benguela"] },
  { slug: "business", label: "Business", queries: ["stock market", "money banknotes", "office business meeting", "oil refinery"] },
  { slug: "africa", label: "África", queries: ["Africa savanna", "Nairobi", "Lagos Nigeria", "Cape Town"] },
  { slug: "mundo", label: "Mundo", queries: ["city skyline", "United Nations", "earth globe", "airport"] },
];

export const NAV_EXTRA = [
  { href: "/esporte", label: "Futebol" },
  { href: "/cambio", label: "Câmbio" },
];
