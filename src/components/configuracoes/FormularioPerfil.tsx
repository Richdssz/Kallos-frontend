"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Save } from "lucide-react";
import {
  perfilSchema,
  type PerfilFormData,
} from "@/schemas/configuracoes/configuracoesSchema";
import { useAuthStore } from "@/store/painel/authStore";
import { useUiStore } from "@/store/uiStore";

const classeCampo =
  "mt-2 w-full rounded-xl border border-salvia-claro bg-white px-3.5 py-2.5 text-sm text-verde-profundo outline-none transition-colors placeholder:text-verde-acinzentado/70 focus:border-verde-kallos focus:ring-2 focus:ring-verde-kallos/15";

export function FormularioPerfil() {
  const usuario = useAuthStore((state) => state.usuario);
  const atualizarUsuario = useAuthStore((state) => state.atualizarUsuario);
  const mostrarNotificacao = useUiStore((state) => state.mostrarNotificacao);

  const [alteracoesSalvas, setAlteracoesSalvas] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PerfilFormData>({
    resolver: zodResolver(perfilSchema),
    defaultValues: {
      nome: usuario?.nome ?? "",
      crp: usuario?.crp ?? "",
      telefone: usuario?.telefone ?? "",
      email: usuario?.email ?? "",
      especialidade: usuario?.especialidade ?? "",
    },
  });

  async function salvarLocalmente(dados: PerfilFormData) {
    setSalvando(true);
    setErroEnvio("");

    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      atualizarUsuario(dados);
      setAlteracoesSalvas(true);
      mostrarNotificacao("sucesso", "Perfil profissional atualizado.");
    } catch {
      setErroEnvio("Não foi possível salvar o perfil. Tente novamente.");
      mostrarNotificacao("erro", "Não foi possível salvar o perfil.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form
      className="mt-6"
      onSubmit={handleSubmit(salvarLocalmente)}
      onChange={() => {
        setAlteracoesSalvas(false);
        setErroEnvio("");
      }}
      aria-busy={salvando}
      noValidate
    >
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
            type="text"
            autoComplete="name"
            className={classeCampo}
            {...register("nome")}
            aria-invalid={Boolean(errors.nome)}
            aria-describedby={errors.nome ? "erro-nome" : undefined}
          />
          {errors.nome && (
            <p id="erro-nome" className="mt-1.5 text-sm text-red-700" role="alert">
              {errors.nome.message}
            </p>
          )}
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
            type="text"
            className={`${classeCampo} fonte-codigo`}
            {...register("crp")}
            aria-invalid={Boolean(errors.crp)}
            aria-describedby={errors.crp ? "erro-crp" : undefined}
          />
          {errors.crp && (
            <p id="erro-crp" className="mt-1.5 text-sm text-red-700" role="alert">
              {errors.crp.message}
            </p>
          )}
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
            type="tel"
            autoComplete="tel"
            className={classeCampo}
            {...register("telefone")}
            aria-invalid={Boolean(errors.telefone)}
            aria-describedby={errors.telefone ? "erro-telefone" : undefined}
          />
          {errors.telefone && (
            <p
              id="erro-telefone"
              className="mt-1.5 text-sm text-red-700"
              role="alert"
            >
              {errors.telefone.message}
            </p>
          )}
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
            type="email"
            autoComplete="email"
            className={classeCampo}
            {...register("email")}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "erro-email aviso-email" : "aviso-email"}
          />
          {errors.email && (
            <p id="erro-email" className="mt-1.5 text-sm text-red-700" role="alert">
              {errors.email.message}
            </p>
          )}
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
            type="text"
            className={classeCampo}
            {...register("especialidade")}
            aria-invalid={Boolean(errors.especialidade)}
            aria-describedby={
              errors.especialidade ? "erro-especialidade" : undefined
            }
          />
          {errors.especialidade && (
            <p
              id="erro-especialidade"
              className="mt-1.5 text-sm text-red-700"
              role="alert"
            >
              {errors.especialidade.message}
            </p>
          )}
        </div>
      </div>

      {erroEnvio && (
        <p
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          {erroEnvio}
        </p>
      )}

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
          disabled={salvando}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-verde-kallos px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-verde-profundo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-verde-kallos disabled:cursor-not-allowed disabled:opacity-60"
        >
          {salvando ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {salvando ? "Salvando..." : "Salvar alterações"}
        </button>
      </div>
    </form>
  );
}
