"use client";

import { ArrowUpRight } from "lucide-react";

interface ClassificacaoCidCardProps {
  cidPrincipal: string;
  cidSecundario: string;
  onChangeCidPrincipal: (valor: string) => void;
  onChangeCidSecundario: (valor: string) => void;
  onAbrirBuscaCid: (alvo: "principal" | "secundario") => void;
}

export function ClassificacaoCidCard({
  cidPrincipal,
  cidSecundario,
  onChangeCidPrincipal,
  onChangeCidSecundario,
  onAbrirBuscaCid,
}: ClassificacaoCidCardProps) {
  return (
    <section className="rounded-2xl border border-salvia-claro bg-white p-6 shadow-xs lg:col-span-5">
      <h2 className="fonte-titulo text-xl font-bold text-verde-profundo">
        Classificação CID
      </h2>
      <p className="mt-0.5 text-xs text-verde-acinzentado">
        Códigos registrados no prontuário único.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="cid-principal"
              className="block text-xs font-medium text-verde-acinzentado"
            >
              CID principal
            </label>
            <button
              type="button"
              onClick={() => onAbrirBuscaCid("principal")}
              className="text-[11px] font-medium text-verde-kallos hover:underline cursor-pointer"
            >
              Selecionar
            </button>
          </div>
          <input
            id="cid-principal"
            type="text"
            value={cidPrincipal}
            onChange={(e) => onChangeCidPrincipal(e.target.value)}
            placeholder="Ex: F41.1 — Ansiedade generalizada"
            className="fonte-codigo mt-1.5 w-full rounded-xl border border-salvia-claro bg-white px-3.5 py-2.5 text-xs font-semibold text-verde-profundo placeholder:font-sans placeholder:font-normal placeholder:text-verde-acinzentado/70 outline-none focus:border-verde-kallos"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="cid-secundario"
              className="block text-xs font-medium text-verde-acinzentado"
            >
              CID secundário
            </label>
            <button
              type="button"
              onClick={() => onAbrirBuscaCid("secundario")}
              className="text-[11px] font-medium text-verde-kallos hover:underline cursor-pointer"
            >
              Selecionar
            </button>
          </div>
          <input
            id="cid-secundario"
            type="text"
            value={cidSecundario}
            onChange={(e) => onChangeCidSecundario(e.target.value)}
            placeholder="Opcional (ex: F32.1 — Episódio depressivo)"
            className="fonte-codigo mt-1.5 w-full rounded-xl border border-salvia-claro bg-white px-3.5 py-2.5 text-xs font-semibold text-verde-profundo placeholder:font-sans placeholder:font-normal placeholder:text-verde-acinzentado/70 outline-none focus:border-verde-kallos"
          />
        </div>

        <button
          type="button"
          onClick={() => onAbrirBuscaCid("principal")}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-verde-kallos hover:text-verde-profundo transition-colors cursor-pointer"
        >
          Buscar no catálogo
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  );
}
