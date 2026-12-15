import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

// Subscrição da newsletter.
// - Com NEWSLETTER_WEBHOOK_URL definido, o email é enviado para esse endereço
//   (Formspree, Brevo, Buttondown, Zapier, Make...) como JSON.
// - Sem ele, guarda em data/subscribers.csv. Isto serve para testar localmente: em
//   hospedagens como o Render gratuito o disco é apagado a cada deploy.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(ip)) {
    return Response.json({ error: "Demasiadas tentativas. Tenta mais tarde." }, { status: 429 });
  }

  let body: { email?: unknown; website?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Pedido inválido." }, { status: 400 });
  }

  // Robôs preenchem o campo escondido: fingimos sucesso e não guardamos nada.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return Response.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || email.length > 254 || !EMAIL.test(email)) {
    return Response.json({ error: "Escreve um email válido." }, { status: 400 });
  }

  const record = { email, source: "lecythm", at: new Date().toISOString() };
  const webhook = process.env.NEWSLETTER_WEBHOOK_URL;

  try {
    if (webhook) {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(record),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } else {
      const dir = path.join(process.cwd(), "data");
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "subscribers.csv"), `${record.at},${record.email}\n`, "utf8");
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Não foi possível guardar agora. Tenta outra vez." }, { status: 502 });
  }
}
