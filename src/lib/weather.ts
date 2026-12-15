// Clima via MET Norway (api.met.no). Permite uso comercial com atribuição
// e um User-Agent que identifique o site.
import { SITE } from "./site";

export type CityWeather = {
  city: string;
  temp: number;
  symbol: string;
  label: string;
};

const CITIES = [
  { city: "Luanda", lat: -8.84, lon: 13.23 },
  { city: "Benguela", lat: -12.58, lon: 13.41 },
  { city: "Huambo", lat: -12.78, lon: 15.74 },
  { city: "Lubango", lat: -14.92, lon: 13.49 },
];

type MetResponse = {
  properties?: {
    timeseries?: {
      data: {
        instant: { details: { air_temperature: number } };
        next_1_hours?: { summary: { symbol_code: string } };
      };
    }[];
  };
};

const LABELS: [string, string][] = [
  ["clearsky", "Céu limpo"],
  ["fair", "Pouco nublado"],
  ["partlycloudy", "Parcialmente nublado"],
  ["cloudy", "Nublado"],
  ["fog", "Nevoeiro"],
  ["thunder", "Trovoada"],
  ["heavyrain", "Chuva forte"],
  ["rain", "Chuva"],
  ["drizzle", "Chuvisco"],
];

function labelFor(symbol: string): string {
  const hit = LABELS.find(([key]) => symbol.includes(key));
  return hit ? hit[1] : "Tempo estável";
}

async function fetchCity(c: (typeof CITIES)[number]): Promise<CityWeather | null> {
  try {
    const res = await fetch(
      `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${c.lat}&lon=${c.lon}`,
      {
        headers: { "User-Agent": SITE.userAgent },
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as MetResponse;
    const now = json.properties?.timeseries?.[0]?.data;
    if (!now) return null;
    const symbol = now.next_1_hours?.summary.symbol_code ?? "cloudy";
    return {
      city: c.city,
      temp: Math.round(now.instant.details.air_temperature),
      symbol,
      label: labelFor(symbol),
    };
  } catch {
    return null;
  }
}

export async function getWeather(): Promise<CityWeather[]> {
  const all = await Promise.all(CITIES.map(fetchCity));
  return all.filter((w): w is CityWeather => w !== null);
}
