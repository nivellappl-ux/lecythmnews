"use client";

import { useRouter } from "next/navigation";

export function BackButton({ label = "Voltar" }: { label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="group inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-bold text-zinc-800 transition hover:border-[var(--red)] hover:text-[var(--red)]"
    >
      <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>
      {label}
    </button>
  );
}
