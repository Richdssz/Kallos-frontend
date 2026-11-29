"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { buscarCatalogoCid } from "@/services/prontuario/prontuarioService";

interface ModalBuscaCidProps {
  aberto: boolean;
  alvo: "principal" | "secundario";
  onTrocarAlvo: (alvo: "principal" | "secundario") => void;
  onFechar: () => void;
  onSelecionarCid: (cid: string) => void;
}

export function ModalBuscaCid({
  aberto,
  alvo,
  onTrocarAlvo,
  onFechar,
  onSelecionarCid,
}: ModalBuscaCidProps) {
  const [busca, setBusca] = useState("");

  useEffect(() => {
    if (!aberto) return;
    function aoPressionarTecla(e: KeyboardEvent) {
      if (e.key === "Escape") onFechar();
    }
    window.addEventListener("keydown", aoPressionarTecla);
    return () => window.removeEventListener("keydown", aoPressionarTecla);
  }, [aberto, onFechar]);

  const { data: listaCid = [], isLoading } = useQuery({
    queryKey: ["cid", busca],
    queryFn: () => buscarCatalogoCid(busca),
    enabled: aberto,
  });

  if (!aberto) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Catálogo CID-10"
      className="fixed inset-0 z-50 flex items-center justify-center bg-verde-profundo/40 p-4 backdrop-blur-[1px]"
      onClick={onFechar}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-salvia-claro bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="fonte-titulo text-base font-bold text-verde-profundo">
            Catálogo CID-10
          </h3>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar catálogo CID"
            className="rounded-lg p-1 text-verde-acinzentado hover:bg-salvia-claro/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="text-verde-acinzentado">Aplicar em:</span>
          <button
            type="button"
            onClick={() => onTrocarAlvo("principal")}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
              alvo === "principal"
                ? "bg-verde-kallos text-white"
                : "border border-salvia-claro text-verde-profundo hover:bg-salvia-claro/40"
            }`}
          >
            CID principal
          </button>
          <button
            type="button"
            onClick={() => onTrocarAlvo("secundario")}
            className={`rounded-lg px-2.5 py-1 font-medium transition-colors cursor-pointer ${
              alvo === "secundario"
                ? "bg-verde-kallos text-white"
                : "border border-salvia-claro text-verde-profundo hover:bg-salvia-claro/40"
            }`}
          >
            CID secundário
          </button>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-verde-acinzentado" />
          <input
            type="text"
            autoFocus
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código ou descrição (ex: F41.1)"
            className="w-full rounded-xl border border-salvia-claro py-2 pl-9 pr-3 text-xs text-verde-profundo outline-none focus:border-verde-kallos"
          />
        </div>

        <div className="mt-3 max-h-60 space-y-1.5 overflow-y-auto">
          {isLoading ? (
            <p className="py-4 text-center text-xs text-verde-acinzentado">
              Carregando códigos CID...
            </p>
          ) : listaCid.length === 0 ? (
            <p className="py-4 text-center text-xs text-verde-acinzentado">
              Nenhum código encontrado para &quot;{busca}&quot;.
            </p>
          ) : (
            listaCid.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  onSelecionarCid(item);
                  onFechar();
                }}
                className="fonte-codigo flex w-full items-center justify-between rounded-xl border border-salvia-claro/80 px-3 py-2 text-left text-xs text-verde-profundo hover:bg-salvia-claro/40 transition-colors cursor-pointer"
              >
                <span>{item}</span>
                <span className="font-sans text-[11px] font-medium text-verde-kallos">
                  Selecionar
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
