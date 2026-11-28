"use client";

import { FormEvent, useState } from "react";
import { Save } from "lucide-react";
import { useConsultorioStore } from "@/store/painel/consultorioStore";

interface DadosConsultorio {
  razaoSocial: string;
  endereco: string;
  telefone: string;
  valorPadraoSessao: string;
}

type CampoConsultorio = keyof DadosConsultorio;

const classeCampo =
  "mt-2 w-full rounded-xl border border-salvia-claro bg-white px-3.5 py-2.5 text-sm text-verde-profundo outline-none transition-colors placeholder:text-verde-acinzentado/70 focus:border-verde-kallos focus:ring-2 focus:ring-verde-kallos/15";

export function FormularioConsultorio() {
  const valorPadraoSessao = useConsultorioStore(
    (state) => state.valorPadraoSessao,
  );

  const [dados, setDados] = useState<DadosConsultorio>({
    razaoSocial: "Kallos Psi Psicologia Ltda.",
    endereco: "Rua das Acácias, 120 - Recife, PE",
    telefone: "(81) 3333-4444",
    valorPadraoSessao: String(valorPadraoSessao),
  });
  const [alteracoesSalvas, setAlteracoesSalvas] = useState(false);

  function atualizarCampo(campo: CampoConsultorio, valor: string) {
    setDados((dadosAtuais) => ({
      ...dadosAtuais,
      [campo]: valor,
    }));
    setAlteracoesSalvas(false);
  }

  function salvarLocalmente(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAlteracoesSalvas(true);
  }

  return (
    <form className="mt-6" onSubmit={salvarLocalmente}>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <label
            htmlFor="razao-social"
            className="text-sm font-medium text-verde-profundo"
          >
            Razão social
          </label>
          <input
            id="razao-social"
            name="razaoSocial"
            type="text"
            autoComplete="organization"
            className={classeCampo}
            value={dados.razaoSocial}
            onChange={(evento) =>
              atualizarCampo("razaoSocial", evento.target.value)
            }
          />
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="endereco"
            className="text-sm font-medium text-verde-profundo"
          >
            Endereço
          </label>
          <input
            id="endereco"
            name="endereco"
            type="text"
            autoComplete="street-address"
            className={classeCampo}
            value={dados.endereco}
            onChange={(evento) =>
              atualizarCampo("endereco", evento.target.value)
            }
          />
        </div>

        <div>
          <label
            htmlFor="telefone-consultorio"
            className="text-sm font-medium text-verde-profundo"
          >
            Telefone
          </label>
          <input
            id="telefone-consultorio"
            name="telefone"
            type="tel"
            autoComplete="tel"
            className={classeCampo}
            value={dados.telefone}
            onChange={(evento) =>
              atualizarCampo("telefone", evento.target.value)
            }
          />
        </div>

        <div>
          <label
            htmlFor="valor-padrao-sessao"
            className="text-sm font-medium text-verde-profundo"
          >
            Valor padrão da sessão
          </label>
          <div className="relative">
            <span
              className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center pt-2 text-sm text-verde-acinzentado"
              aria-hidden="true"
            >
              R$
            </span>
            <input
              id="valor-padrao-sessao"
              name="valorPadraoSessao"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              className={`${classeCampo} pl-11 fonte-codigo`}
              value={dados.valorPadraoSessao}
              onChange={(evento) =>
                atualizarCampo("valorPadraoSessao", evento.target.value)
              }
              aria-label="Valor padrão da sessão em reais"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-salvia-claro pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-verde-acinzentado"
        >
          {alteracoesSalvas
            ? "Alterações mantidas localmente nesta etapa."
            : "Revise as informações antes de salvar."}
        </p>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-verde-kallos px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-verde-profundo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde-kallos"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Salvar alterações
        </button>
      </div>
    </form>
  );
}
