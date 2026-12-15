import { getAllHistory, getRates } from "@/lib/bna";
import { KwanzaRadar } from "./kwanza-radar";

export async function RadarSection({ title = "radar do kwanza" }: { title?: string }) {
  const rates = await getRates();
  if (!rates.length) return null;
  const history = await getAllHistory(rates.map((r) => r.code));
  return (
    <section aria-labelledby="radar-title">
      <h2 id="radar-title" className="section-title">{title}</h2>
      <p className="mt-2 text-sm text-zinc-500">
        Converte kwanzas e vê como a taxa de referência do BNA se moveu nos últimos 12 meses. Passa o rato (ou o dedo) pelo gráfico.
      </p>
      <div className="mt-5">
        <KwanzaRadar rates={rates} history={history} />
      </div>
    </section>
  );
}
