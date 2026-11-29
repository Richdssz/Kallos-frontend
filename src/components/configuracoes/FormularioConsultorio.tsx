"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import { KallosLogo } from "@/components/KallosLogo";
import {
  useAtualizarConsultorio,
  useConsultorio,
} from "@/hooks/configuracoes/useConfiguracoes";
import {
  consultorioSchema,
  type ConsultorioFormData,
} from "@/schemas/configuracoes/configuracoesSchema";
import { ApiError } from "@/services/api";
import { useConsultorioStore } from "@/store/painel/consultorioStore";

const classeCampo =
  "mt-2 w-full rounded-xl border border-salvia-claro bg-white px-3.5 py-2.5 text-sm text-verde-profundo outline-none transition-colors placeholder:text-verde-acinzentado/70 focus:border-verde-kallos focus:ring-2 focus:ring-verde-kallos/15";

const TAMANHO_MAXIMO_LOGOTIPO = 2 * 1024 * 1024;
const TIPOS_LOGOTIPO_PERMITIDOS = ["image/png", "image/jpeg", "image/webp"];

export function FormularioConsultorio() {
  const razaoSocial = useConsultorioStore((state) => state.razaoSocial);
  const endereco = useConsultorioStore((state) => state.endereco);
  const telefone = useConsultorioStore((state) => state.telefone);
  const valorPadraoSessao = useConsultorioStore(
    (state) => state.valorPadraoSessao,
  );
  const logoUrl = useConsultorioStore((state) => state.logoUrl);
  const consultaConsultorio = useConsultorio();
  const atualizarConsultorio = useAtualizarConsultorio();

  const [alteracoesSalvas, setAlteracoesSalvas] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [arquivoLogotipo, setArquivoLogotipo] = useState<File | null>(null);
  const [previewLogotipo, setPreviewLogotipo] = useState<string | null>(logoUrl);
  const [logotipoRemovido, setLogotipoRemovido] = useState(false);
  const [erroLogotipo, setErroLogotipo] = useState("");
  const inputLogotipoRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ConsultorioFormData>({
    resolver: zodResolver(consultorioSchema),
    defaultValues: {
      razaoSocial,
      endereco,
      telefone,
      valorPadraoSessao: String(valorPadraoSessao),
    },
  });

  useEffect(() => {
    if (consultaConsultorio.data) {
      reset({
        razaoSocial: consultaConsultorio.data.razaoSocial,
        endereco: consultaConsultorio.data.endereco,
        telefone: consultaConsultorio.data.telefone,
        valorPadraoSessao: String(
          consultaConsultorio.data.valorPadraoSessao,
        ),
      });
      setPreviewLogotipo(consultaConsultorio.data.logoUrl);
    }
  }, [consultaConsultorio.data, reset]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  async function salvarConsultorio(dados: ConsultorioFormData) {
    setErroEnvio("");

    try {
      await atualizarConsultorio.mutateAsync({
        dados: {
          razaoSocial: dados.razaoSocial,
          endereco: dados.endereco,
          telefone: dados.telefone,
          valorPadraoSessao: Number(dados.valorPadraoSessao),
        },
        logotipo: arquivoLogotipo,
        removerLogotipo: logotipoRemovido,
      });
      setLogotipoRemovido(false);
      setAlteracoesSalvas(true);
    } catch (erro) {
      if (erro instanceof ApiError && erro.campos) {
        for (const campoErro of erro.campos) {
          if (campoErro.campo in consultorioSchema.shape) {
            setError(campoErro.campo as keyof ConsultorioFormData, {
              message: campoErro.mensagem,
            });
          }
        }
      }
      setErroEnvio(
        erro instanceof Error
          ? erro.message
          : "Não foi possível salvar o consultório. Tente novamente.",
      );
    }
  }

  if (consultaConsultorio.isPending) {
    return (
      <div className="mt-6 space-y-4" aria-label="Carregando consultório">
        <div className="h-11 animate-pulse rounded-xl bg-salvia-claro" />
        <div className="h-11 animate-pulse rounded-xl bg-salvia-claro" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-11 animate-pulse rounded-xl bg-salvia-claro" />
          <div className="h-11 animate-pulse rounded-xl bg-salvia-claro" />
        </div>
      </div>
    );
  }

  if (consultaConsultorio.isError) {
    return (
      <div
        className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        role="alert"
      >
        <p>Não foi possível carregar os dados do consultório.</p>
        <button
          type="button"
          onClick={() => consultaConsultorio.refetch()}
          className="mt-3 font-semibold underline underline-offset-4"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const salvando = atualizarConsultorio.isPending;

  function liberarPreviewAtual() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  }

  function selecionarLogotipo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    setErroLogotipo("");

    if (!arquivo) return;

    if (!TIPOS_LOGOTIPO_PERMITIDOS.includes(arquivo.type)) {
      setErroLogotipo("Use uma imagem PNG, JPG ou WebP.");
      evento.target.value = "";
      return;
    }

    if (arquivo.size > TAMANHO_MAXIMO_LOGOTIPO) {
      setErroLogotipo("A imagem deve ter no máximo 2 MB.");
      evento.target.value = "";
      return;
    }

    liberarPreviewAtual();

    const previewUrl = URL.createObjectURL(arquivo);
    previewUrlRef.current = previewUrl;
    setArquivoLogotipo(arquivo);
    setPreviewLogotipo(previewUrl);
    setLogotipoRemovido(false);
    setAlteracoesSalvas(false);
  }

  function removerLogotipo() {
    liberarPreviewAtual();
    setArquivoLogotipo(null);
    setPreviewLogotipo(null);
    setLogotipoRemovido(true);
    setErroLogotipo("");
    setAlteracoesSalvas(false);

    if (inputLogotipoRef.current) {
      inputLogotipoRef.current.value = "";
    }
  }

  return (
    <form
      className="mt-6"
      onSubmit={handleSubmit(salvarConsultorio)}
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
            htmlFor="razao-social"
            className="text-sm font-medium text-verde-profundo"
          >
            Razão social
          </label>
          <input
            id="razao-social"
            type="text"
            autoComplete="organization"
            className={classeCampo}
            {...register("razaoSocial")}
            aria-invalid={Boolean(errors.razaoSocial)}
            aria-describedby={
              errors.razaoSocial ? "erro-razao-social" : undefined
            }
          />
          {errors.razaoSocial && (
            <p
              id="erro-razao-social"
              className="mt-1.5 text-sm text-red-700"
              role="alert"
            >
              {errors.razaoSocial.message}
            </p>
          )}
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
            type="text"
            autoComplete="street-address"
            className={classeCampo}
            {...register("endereco")}
            aria-invalid={Boolean(errors.endereco)}
            aria-describedby={errors.endereco ? "erro-endereco" : undefined}
          />
          {errors.endereco && (
            <p
              id="erro-endereco"
              className="mt-1.5 text-sm text-red-700"
              role="alert"
            >
              {errors.endereco.message}
            </p>
          )}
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
            type="tel"
            autoComplete="tel"
            className={classeCampo}
            {...register("telefone")}
            aria-invalid={Boolean(errors.telefone)}
            aria-describedby={errors.telefone ? "erro-telefone-consultorio" : undefined}
          />
          {errors.telefone && (
            <p
              id="erro-telefone-consultorio"
              className="mt-1.5 text-sm text-red-700"
              role="alert"
            >
              {errors.telefone.message}
            </p>
          )}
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
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              className={`${classeCampo} pl-11 fonte-codigo`}
              {...register("valorPadraoSessao")}
              aria-invalid={Boolean(errors.valorPadraoSessao)}
              aria-label="Valor padrão da sessão em reais"
              aria-describedby={
                errors.valorPadraoSessao ? "erro-valor-sessao" : undefined
              }
            />
          </div>
          {errors.valorPadraoSessao && (
            <p
              id="erro-valor-sessao"
              className="mt-1.5 text-sm text-red-700"
              role="alert"
            >
              {errors.valorPadraoSessao.message}
            </p>
          )}
        </div>
      </div>

      <section
        className="mt-8 border-t border-salvia-claro pt-6"
        aria-labelledby="titulo-logotipo"
      >
        <h3
          id="titulo-logotipo"
          className="text-base font-semibold text-verde-profundo"
        >
          Logotipo do consultório
        </h3>
        <p className="mt-1 text-sm leading-6 text-verde-acinzentado">
          Escolha uma imagem para visualizar como ela ficará na identidade do
          consultório.
        </p>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-salvia-claro bg-creme">
            {previewLogotipo ? (
              <Image
                src={previewLogotipo}
                alt="Pré-visualização do novo logotipo"
                fill
                sizes="96px"
                unoptimized
                className="object-contain p-2"
              />
            ) : (
              <KallosLogo className="h-12 w-12" variant="dark" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              <input
                ref={inputLogotipoRef}
                id="logotipo"
                name="logotipo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="peer sr-only"
                onChange={selecionarLogotipo}
              />
              <label
                htmlFor="logotipo"
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-verde-kallos bg-white px-4 py-2.5 text-sm font-semibold text-verde-kallos transition-colors hover:bg-salvia-claro peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-verde-kallos"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                Escolher imagem
              </label>

              {previewLogotipo && (
                <button
                  type="button"
                  onClick={removerLogotipo}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remover
                </button>
              )}
            </div>

            <p className="mt-2 truncate text-xs text-verde-acinzentado">
              {arquivoLogotipo
                ? arquivoLogotipo.name
                : "Formatos aceitos: PNG, JPG e WebP."}
            </p>

            {erroLogotipo && (
              <p className="mt-2 text-sm text-red-700" role="alert">
                {erroLogotipo}
              </p>
            )}
          </div>
        </div>
      </section>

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
