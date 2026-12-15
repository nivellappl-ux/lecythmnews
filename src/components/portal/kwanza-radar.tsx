"use client";

import { useMemo, useState } from "react";

type Rate = { code: string; name: string; value: number; date: string };
type Point = { date: string; value: number };

const fmt = (v: number, d = 2) =>
  new Intl.NumberFormat("pt-AO", { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);

const W = 640;
const H = 200;
const PAD = 8;

export function KwanzaRadar({
  rates,
  history,
}: {
  rates: Rate[];
  history: Record<string, Point[]>;
}) {
  const available = rates.filter((r) => history[r.code]);
  const [code, setCode] = useState(available[0]?.code ?? rates[0]?.code ?? "USD");
  const [amount, setAmount] = useState("100");
  const [toKz, setToKz] = useState(true);
  const [hover, setHover] = useState<number | null>(null);

  const rate = rates.find((r) => r.code === code);
  const series = useMemo(() => history[code] ?? [], [history, code]);

  const chart = useMemo(() => {
    if (series.length < 2) return null;
    const values = series.map((p) => p.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pts = series.map((p, i) => ({
      x: PAD + (i / (series.length - 1)) * (W - PAD * 2),
      y: PAD + (1 - (p.value - min) / span) * (H - PAD * 2),
    }));
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const area = `${line} L${pts[pts.length - 1].x} ${H} L${pts[0].x} ${H} Z`;
    const first = values[0];
    const last = values[values.length - 1];
    return { pts, line, area, min, max, change: ((last - first) / first) * 100 };
  }, [series]);

  if (!rate) return null;

  const n = Number(amount.replace(",", "."));
  const valid = Number.isFinite(n) && n >= 0;
  const result = !valid ? null : toKz ? n * rate.value : n / rate.value;
  const point = hover !== null ? series[hover] : null;
  const shown = point ?? series[series.length - 1];

  return (
    <div className="grid gap-6 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm lg:grid-cols-[360px_1fr]">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--red)]">Conversor</p>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Moeda">
          {rates.map((r) => (
            <button
              key={r.code}
              type="button"
              role="tab"
              aria-selected={r.code === code}
              onClick={() => setCode(r.code)}
              className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                r.code === code ? "bg-[var(--red)] text-white" : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              }`}
            >
              {r.code}
            </button>
          ))}
        </div>

        <label className="mt-4 block text-xs font-bold text-zinc-500" htmlFor="radar-amount">
          {toKz ? `Valor em ${rate.code}` : "Valor em Kz"}
        </label>
        <input
          id="radar-amount"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-3 text-2xl font-extrabold outline-none focus:border-[var(--red)] focus:ring-2 focus:ring-[var(--red)]/20"
        />

        <button
          type="button"
          onClick={() => setToKz((v) => !v)}
          className="my-3 inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-bold text-zinc-700 transition hover:border-[var(--red)] hover:text-[var(--red)]"
        >
          <span aria-hidden="true">⇅</span> Inverter
        </button>

        <p className="text-xs font-bold text-zinc-500">{toKz ? "Equivale a (Kz)" : `Equivale a (${rate.code})`}</p>
        <p className="mt-1 text-3xl font-extrabold text-[var(--black-red)]" aria-live="polite">
          {result === null ? "—" : toKz ? `${fmt(result)} Kz` : `${fmt(result)} ${rate.code}`}
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          1 {rate.code} = {fmt(rate.value)} Kz · Taxa de referência BNA de {rate.date}
        </p>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--red)]">
              {rate.code} / Kz · últimos 12 meses
            </p>
            <p className="mt-1 text-2xl font-extrabold">
              {shown ? `${fmt(shown.value)} Kz` : "—"}
              <span className="ml-2 text-xs font-bold text-zinc-500">{shown?.date}</span>
            </p>
          </div>
          {chart && (
            <p className={`text-sm font-extrabold ${chart.change >= 0 ? "text-[var(--red)]" : "text-emerald-700"}`}>
              {chart.change >= 0 ? "▲" : "▼"} {fmt(Math.abs(chart.change))}% em {series.length} dias úteis
            </p>
          )}
        </div>

        {chart ? (
          <>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="mt-3 h-52 w-full touch-none"
              role="img"
              aria-label={`Evolução da taxa ${rate.code}/Kz`}
              onPointerLeave={() => setHover(null)}
              onPointerMove={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const ratio = (e.clientX - box.left) / box.width;
                setHover(Math.max(0, Math.min(series.length - 1, Math.round(ratio * (series.length - 1)))));
              }}
            >
              <defs>
                <linearGradient id="radar-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff3d1a" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#ff3d1a" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={chart.area} fill="url(#radar-fill)" />
              <path d={chart.line} fill="none" stroke="#c40000" strokeWidth="2.5" strokeLinejoin="round" />
              {hover !== null && (
                <>
                  <line x1={chart.pts[hover].x} x2={chart.pts[hover].x} y1="0" y2={H} stroke="#140000" strokeOpacity="0.25" />
                  <circle cx={chart.pts[hover].x} cy={chart.pts[hover].y} r="5" fill="#c40000" stroke="#fff" strokeWidth="2" />
                </>
              )}
            </svg>
            <div className="mt-1 flex justify-between text-xs text-zinc-500">
              <span>Mín. {fmt(chart.min)} Kz</span>
              <span>Máx. {fmt(chart.max)} Kz</span>
            </div>
          </>
        ) : (
          <p className="mt-6 text-sm text-zinc-500">Histórico indisponível para esta moeda.</p>
        )}
      </div>
    </div>
  );
}
