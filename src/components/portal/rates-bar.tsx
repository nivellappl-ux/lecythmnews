import Link from "next/link";
import { formatKz, getRates } from "@/lib/bna";
import { getWeather } from "@/lib/weather";

export async function RatesBar() {
  const [rates, weather] = await Promise.all([getRates(), getWeather()]);
  if (!rates.length && !weather.length) return null;

  const items = [
    ...rates.map((r) => (
      <span key={r.code} className="flex items-baseline gap-1.5 whitespace-nowrap">
        <span className="text-[11px] font-extrabold uppercase text-zinc-500">{r.name}</span>
        <span className="text-sm font-bold">{formatKz(r.value)} Kz</span>
      </span>
    )),
    ...weather.map((w) => (
      <span key={w.city} className="flex items-baseline gap-1.5 whitespace-nowrap">
        <span className="text-[11px] font-extrabold uppercase text-zinc-500">{w.city}</span>
        <span className="text-sm font-bold">{w.temp}°C</span>
        <span className="text-xs text-zinc-500">{w.label}</span>
      </span>
    )),
  ];

  return (
    <div className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-4">
        <Link
          href="/cambio"
          className="shrink-0 border-b-2 border-[var(--brand)] py-2 text-[11px] font-extrabold uppercase text-[var(--brand)]"
        >
          Câmbio BNA
        </Link>
        <div className="marquee relative min-w-0 flex-1 overflow-hidden py-2">
          <div className="marquee-track gap-8" aria-label="Câmbio e clima">
            <div className="flex gap-8 pr-8">{items}</div>
            <div className="flex gap-8 pr-8" aria-hidden="true">{items}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
