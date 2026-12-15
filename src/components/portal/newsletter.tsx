"use client";

import { useState } from "react";

type State = "idle" | "sending" | "done" | "error";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // campo-armadilha para robôs
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && json.ok) {
        setState("done");
        setMessage("Feito! Vais receber o resumo do dia no teu email.");
        setEmail("");
      } else {
        setState("error");
        setMessage(json.error ?? "Não foi possível subscrever. Tenta outra vez.");
      }
    } catch {
      setState("error");
      setMessage("Sem ligação. Tenta outra vez dentro de instantes.");
    }
  }

  return (
    <section aria-labelledby="newsletter-title" className="bg-palette relative mt-16 text-white">
      <div className="glow-line" />
      <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-4 py-12 md:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--glow)]">Newsletter</p>
          <h2 id="newsletter-title" className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            O dia em 3 minutos, todas as manhãs.
          </h2>
          <p className="mt-3 max-w-md text-white/70">
            Câmbio do BNA, as notícias que importam e os jogos do dia, no teu email. Sem spam e podes sair quando quiseres.
          </p>
        </div>

        <form onSubmit={submit} noValidate aria-describedby="newsletter-note">
          <label htmlFor="newsletter-email" className="sr-only">Email</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="newsletter-email"
              type="email"
              required
              autoComplete="email"
              placeholder="o-teu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={state === "sending" || state === "done"}
              className="min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/40 outline-none backdrop-blur transition focus:border-[var(--glow)] focus:ring-2 focus:ring-[var(--glow)]/30 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={state === "sending" || state === "done"}
              className="rounded-xl bg-[var(--glow)] px-6 py-3 text-sm font-extrabold uppercase tracking-wider text-white transition hover:bg-white hover:text-[var(--red)] disabled:opacity-60"
            >
              {state === "sending" ? "A enviar…" : state === "done" ? "Subscrito" : "Subscrever"}
            </button>
          </div>
          {/* campo escondido: pessoas não o veem, robôs preenchem */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
          />
          <p
            id="newsletter-note"
            role="status"
            aria-live="polite"
            className={`mt-3 min-h-5 text-sm ${state === "error" ? "text-amber-300" : state === "done" ? "text-emerald-300" : "text-white/50"}`}
          >
            {message || "Ao subscrever, aceitas receber emails do lecythm. Cancelas quando quiseres."}
          </p>
        </form>
      </div>
    </section>
  );
}
