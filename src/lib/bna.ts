// Câmbio oficial do Banco Nacional de Angola (BNA).
// Usa o serviço REST que o próprio site do BNA consome. Não é uma API documentada
// oficialmente, por isso o resultado é guardado em cache e falha em silêncio.
const BASE = "https://www.bna.ao/service/rest/taxas/get/taxa/referencia";

export type Rate = {
  code: string;
  name: string;
  value: number;
  date: string;
};

const CURRENCIES = [
  { code: "usd", name: "Dólar" },
  { code: "eur", name: "Euro" },
  { code: "zar", name: "Rand" },
  { code: "gbp", name: "Libra" },
  { code: "brl", name: "Real" },
];

type BnaResponse = {
  genericResponse?: { taxa: number; data: string; codigoMoeda: string }[];
};

async function fetchRate(code: string, name: string): Promise<Rate | null> {
  try {
    const res = await fetch(`${BASE}?moeda=${code}&tipocambio=b`, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as BnaResponse;
    const row = json.genericResponse?.[0];
    if (!row) return null;
    return { code: row.codigoMoeda, name, value: row.taxa, date: row.data };
  } catch {
    return null;
  }
}

export async function getRates(): Promise<Rate[]> {
  const all = await Promise.all(CURRENCIES.map((c) => fetchRate(c.code, c.name)));
  return all.filter((r): r is Rate => r !== null);
}

export function formatKz(value: number): string {
  return new Intl.NumberFormat("pt-AO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
