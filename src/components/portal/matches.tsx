import type { Match } from "@/lib/football";

function when(iso: string): string {
  return new Intl.DateTimeFormat("pt-AO", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Luanda",
  }).format(new Date(iso));
}

export function MatchCard({ match, index = 0 }: { match: Match; index?: number }) {
  return (
    <div
      className="reveal w-56 shrink-0 snap-start rounded-xl border border-zinc-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      style={{ "--i": index } as React.CSSProperties}
    >
      <p className="text-[11px] font-bold uppercase text-zinc-500">{match.league}</p>
      <p className="text-xs text-zinc-500">{match.finished ? "Terminado" : when(match.date)}</p>
      {[
        { team: match.home, score: match.homeScore },
        { team: match.away, score: match.awayScore },
      ].map((t) => (
        <div key={t.team} className="mt-2 flex items-center justify-between gap-2">
          <span className="truncate text-sm font-bold">{t.team}</span>
          {match.finished && <span className="text-sm font-extrabold">{t.score}</span>}
        </div>
      ))}
    </div>
  );
}

export function MatchStrip({ matches }: { matches: Match[] }) {
  if (!matches.length) {
    return <p className="text-sm text-zinc-500">Sem jogos disponíveis neste momento.</p>;
  }
  return (
    <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-2">
      {matches.map((m, i) => (
        <MatchCard key={m.id} match={m} index={i} />
      ))}
    </div>
  );
}
