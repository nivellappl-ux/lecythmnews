import { getResults, getUpcoming } from "@/lib/football";
import { MatchStrip } from "@/components/portal/matches";

export const revalidate = 600;
export const metadata = { title: "Futebol" };

export default async function Esporte() {
  const [upcoming, results] = await Promise.all([getUpcoming(24), getResults(24)]);
  return (
    <main className="mx-auto max-w-[1280px] space-y-10 px-4 pt-8">
      <section>
        <h1 className="section-title">próximos jogos</h1>
        <div className="mt-4"><MatchStrip matches={upcoming} /></div>
      </section>
      <section>
        <h2 className="section-title">resultados</h2>
        <div className="mt-4"><MatchStrip matches={results} /></div>
      </section>
    </main>
  );
}
