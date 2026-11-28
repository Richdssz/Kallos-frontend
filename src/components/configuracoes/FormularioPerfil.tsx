"use client";

import { FormEvent, useState } from "react";
import { Save } from "lucide-react";
import { useAuthStore } from "@/store/painel/authStore";

interface DadosPerfil {
  nome: string;
  crp: string;
  telefone: string;
  email: string;
  especialidade: string;
}

type CampoPerfil = keyof DadosPerfil;

const classeCampo =
  "mt-2 w-full rounded-xl border border-salvia-claro bg-white px-3.5 py-2.5 text-sm text-verde-profundo outline-none transition-colors placeholder:text-verde-acinzentado/70 focus:border-verde-kallos focus:ring-2 focus:ring-verde-kallos/15";

export function FormularioPerfil() {
  const usuario = useAuthStore((state) => state.usuario);

  const [dados, setDados] = useState<DadosPerfil>({
    nome: usuario?.nome ?? "",
    crp: usuario?.crp ?? "",
    telefone: "(81) 99999-9999",
    email: usuario?.email ?? "",
    especialidade: "Psicologia clínica",
  });
  const [alteracoesSalvas, setAlteracoesSalvas] = useState(false);

  function atualizarCampo(campo: CampoPerfil, valor: string) {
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
            htmlFor="nome"
            className="text-sm font-medium text-verde-profundo"
          >
            Nome completo
          </label>
          <input
            id="nome"
            name="nome"
            type="text"
            autoComplete="name"
            className={classeCampo}
            value={dados.nome}
            onChange={(evento) => atualizarCampo("nome", evento.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="crp"
            className="text-sm font-medium text-verde-profundo"
          >
            CRP
          </label>
          <input
            id="crp"
            name="crp"
            type="text"
            className={`${classeCampo} fonte-codigo`}
            value={dados.crp}
            onChange={(evento) => atualizarCampo("crp", evento.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="telefone"
            className="text-sm font-medium text-verde-profundo"
          >
            Telefone
          </label>
          <input
            id="telefone"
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
            htmlFor="email"
            className="text-sm font-medium text-verde-profundo"
          >
            E-mail de acesso
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className={classeCampo}
            value={dados.email}
            onChange={(evento) => atualizarCampo("email", evento.target.value)}
            aria-describedby="aviso-email"
          />
          <p
            id="aviso-email"
            className="mt-2 text-xs leading-5 text-verde-acinzentado"
          >
            Alterar o e-mail exigirá uma autenticação recente.
          </p>
        </div>

        <div>
          <label
            htmlFor="especialidade"
            className="text-sm font-medium text-verde-profundo"
          >
            Especialidade
          </label>
          <input
            id="especialidade"
            name="especialidade"
            type="text"
            className={classeCampo}
            value={dados.especialidade}
            onChange={(evento) =>
              atualizarCampo("especialidade", evento.target.value)
            }
          />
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
