// Futebol via TheSportsDB (API pública). A chave "123" é a chave de teste gratuita;
// para uso em produção, subscreva um plano e defina THESPORTSDB_KEY no .env.local.
const KEY = process.env.THESPORTSDB_KEY ?? "123";
const BASE = `https://www.thesportsdb.com/api/v1/json/${KEY}`;

export const LEAGUES = [
  { id: "5229", name: "Girabola" },
  { id: "4328", name: "Premier League" },
  { id: "4480", name: "Liga dos Campeões" },
  { id: "4351", name: "Brasileirão" },
];

export type Match = {
  id: string;
  league: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  date: string; // ISO
  finished: boolean;
};

type RawEvent = {
  idEvent: string;
  strHomeTeam: string;
  strAwayTeam: string;
  intHomeScore: string | null;
  intAwayScore: string | null;
  strTimestamp: string | null;
  dateEvent: string;
  strTime: string | null;
};

type EventsResponse = { events?: RawEvent[] | null; results?: RawEvent[] | null };

function toMatch(e: RawEvent, league: string): Match {
  const iso = e.strTimestamp
    ? `${e.strTimestamp}${e.strTimestamp.endsWith("Z") ? "" : "Z"}`
    : `${e.dateEvent}T${e.strTime ?? "00:00:00"}Z`;
  const hs = e.intHomeScore === null || e.intHomeScore === "" ? null : Number(e.intHomeScore);
  const as = e.intAwayScore === null || e.intAwayScore === "" ? null : Number(e.intAwayScore);
  return {
    id: e.idEvent,
    league,
    home: e.strHomeTeam,
    away: e.strAwayTeam,
    homeScore: hs,
    awayScore: as,
    date: iso,
    finished: hs !== null && as !== null,
  };
}

async function load(path: string, league: string): Promise<Match[]> {
  try {
    const res = await fetch(`${BASE}/${path}`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as EventsResponse;
    const list = json.events ?? json.results ?? [];
    return list.map((e) => toMatch(e, league));
  } catch {
    return [];
  }
}

export async function getUpcoming(limit = 12): Promise<Match[]> {
  const groups = await Promise.all(
    LEAGUES.map((l) => load(`eventsnextleague.php?id=${l.id}`, l.name)),
  );
  return groups
    .flat()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, limit);
}

export async function getResults(limit = 12): Promise<Match[]> {
  const groups = await Promise.all(
    LEAGUES.map((l) => load(`eventspastleague.php?id=${l.id}`, l.name)),
  );
  return groups
    .flat()
    .filter((m) => m.finished)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}
