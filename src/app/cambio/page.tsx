import { formatKz, getRates } from "@/lib/bna";
import { getWeather } from "@/lib/weather";
import { RadarSection } from "@/components/portal/radar-section";

export const revalidate = 900;
export const metadata = { title: "Câmbio e clima" };

export default async function Cambio() {
  const [rates, weather] = await Promise.all([getRates(), getWeather()]);
  return (
    <main className="mx-auto max-w-[1280px] space-y-10 px-4 pt-8">
      <section>
        <h1 className="section-title">câmbio bna</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Taxas de referência de venda do Banco Nacional de Angola, em kwanzas (Kz).
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {rates.map((r, i) => (
            <div key={r.code} className="reveal rounded-xl border border-zinc-200 bg-white p-4 shadow-sm" style={{ "--i": i } as React.CSSProperties}>
              <p className="text-xs font-extrabold uppercase text-zinc-500">{r.name} ({r.code})</p>
              <p className="mt-2 text-2xl font-extrabold">{formatKz(r.value)} Kz</p>
              <p className="mt-1 text-xs text-zinc-500">{r.date}</p>
            </div>
          ))}
          {!rates.length && <p className="text-sm text-zinc-500">Câmbio indisponível neste momento.</p>}
        </div>
      </section>
      <RadarSection title="converter e histórico" />
      <section>
        <h2 className="section-title">clima</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {weather.map((w, i) => (
            <div key={w.city} className="reveal rounded-xl border border-zinc-200 bg-white p-4 shadow-sm" style={{ "--i": i } as React.CSSProperties}>
              <p className="text-xs font-extrabold uppercase text-zinc-500">{w.city}</p>
              <p className="mt-2 text-3xl font-extrabold">{w.temp}°C</p>
              <p className="mt-1 text-sm text-zinc-600">{w.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500">Dados meteorológicos: MET Norway.</p>
      </section>
    </main>
  );
}
