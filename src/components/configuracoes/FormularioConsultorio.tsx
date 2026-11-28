"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Save, Trash2 } from "lucide-react";
import { KallosLogo } from "@/components/KallosLogo";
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
  const [arquivoLogotipo, setArquivoLogotipo] = useState<File | null>(null);
  const [previewLogotipo, setPreviewLogotipo] = useState<string | null>(null);
  const [erroLogotipo, setErroLogotipo] = useState("");
  const inputLogotipoRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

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

    if (!arquivo.type.startsWith("image/")) {
      setErroLogotipo("Selecione um arquivo de imagem válido.");
      evento.target.value = "";
      return;
    }

    liberarPreviewAtual();

    const previewUrl = URL.createObjectURL(arquivo);
    previewUrlRef.current = previewUrl;
    setArquivoLogotipo(arquivo);
    setPreviewLogotipo(previewUrl);
    setAlteracoesSalvas(false);
  }

  function removerLogotipo() {
    liberarPreviewAtual();
    setArquivoLogotipo(null);
    setPreviewLogotipo(null);
    setErroLogotipo("");
    setAlteracoesSalvas(false);

    if (inputLogotipoRef.current) {
      inputLogotipoRef.current.value = "";
    }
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
