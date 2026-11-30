"use client";

import { Info } from "lucide-react";
import { useAuthStore } from "@/store/painel/authStore";

const classeCampo =
  "mt-2 w-full rounded-xl border border-salvia-claro bg-[#f8faf8] px-3.5 py-2.5 text-sm text-verde-profundo";

export function PerfilContaAtual() {
  const usuario = useAuthStore((state) => state.usuario);
  const campos = [
    ["Nome completo", usuario?.nome ?? ""],
    ["CRP", usuario?.crp ?? ""],
    ["E-mail de acesso", usuario?.email ?? ""],
    ["Telefone", usuario?.telefone ?? ""],
    ["Especialidade", usuario?.especialidade ?? ""],
  ];

  return (
    <div className="mt-6">
      <div className="grid gap-5 md:grid-cols-2">
        {campos.map(([rotulo, valor], indice) => (
          <div key={rotulo} className={indice === 0 ? "md:col-span-2" : ""}>
            <label className="text-sm font-medium text-verde-profundo">
              {rotulo}
            </label>
            <input
              value={valor}
              readOnly
              aria-label={rotulo}
              placeholder="Não informado"
              className={classeCampo}
            />
          </div>
        ))}
      </div>

      <div
        className="mt-8 flex items-start gap-3 border-t border-salvia-claro pt-6 text-sm text-verde-acinzentado"
        role="status"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-verde-kallos"
          aria-hidden="true"
        />
        <p>
          Estes são os dados reais da conta autenticada. A edição do perfil
          será liberada quando a API de Configurações estiver disponível.
        </p>
      </div>
    </div>
  );
}
