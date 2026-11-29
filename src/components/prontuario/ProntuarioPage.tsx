"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ChevronDown,
  Lock,
  ScanFace,
  ShieldAlert,
} from "lucide-react";
import { useUiStore } from "@/store/uiStore";
import { ApiError } from "@/services/api";
import {
  atualizarProntuario,
  buscarProntuario,
  listarPacientesParaProntuario,
  registrarEvolucao,
} from "@/services/prontuario/prontuarioService";
import { ProntuarioAbasCard } from "./ProntuarioAbasCard";
import { ClassificacaoCidCard } from "./ClassificacaoCidCard";
import { ModalBuscaCid } from "./ModalBuscaCid";

interface ProntuarioPageProps {
  pacienteIdInicial?: string;
}

export function ProntuarioPage({
  pacienteIdInicial = "",
}: ProntuarioPageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mostrarNotificacao = useUiStore((s) => s.mostrarNotificacao);

  const [pacienteId, setPacienteId] = useState(pacienteIdInicial);
  const [acessoNegadoSimulado, setAcessoNegadoSimulado] = useState(false);
  const [modalCidAberto, setModalCidAberto] = useState(false);
  const [alvoCid, setAlvoCid] = useState<"principal" | "secundario">("principal");

  const [anamnese, setAnamnese] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [cidPrincipal, setCidPrincipal] = useState("");
  const [cidSecundario, setCidSecundario] = useState("");

  useEffect(() => {
    setPacienteId(pacienteIdInicial);
  }, [pacienteIdInicial]);

  const { data: pacientesLista = [] } = useQuery({
    queryKey: ["pacientes-prontuario"],
    queryFn: listarPacientesParaProntuario,
  });

  const nomeSelecionado =
    pacientesLista.find((p) => p.id === pacienteId)?.nome ?? "";

  const {
    data: pacienteAtual,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["prontuario", pacienteId],
    queryFn: () => buscarProntuario(pacienteId, nomeSelecionado),
    enabled: Boolean(pacienteId) && !acessoNegadoSimulado,
    retry: (tentativas, erroAtual) => {
      if (erroAtual instanceof ApiError && erroAtual.status === 403) return false;
      return tentativas < 1;
    },
  });

  const erro403Real = error instanceof ApiError && error.status === 403;
  const mostrarAcessoNegado = acessoNegadoSimulado || erro403Real;

  useEffect(() => {
    if (!pacienteAtual) return;
    setAnamnese(pacienteAtual.anamnese);
    setObservacoes(pacienteAtual.observacoes);
    setCidPrincipal(pacienteAtual.cidPrincipal);
    setCidSecundario(pacienteAtual.cidSecundario);
  }, [pacienteAtual]);

  const salvarMutation = useMutation({
    mutationFn: () =>
      atualizarProntuario(pacienteId, {
        prontuarioId: pacienteAtual?.prontuarioId ?? pacienteId,
        anamnese,
        observacoes,
        cidPrincipal,
        cidSecundario,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prontuario", pacienteId] });
      mostrarNotificacao("sucesso", "Registro clínico salvo com sucesso!");
    },
    onError: (erro) => {
      const mensagem =
        erro instanceof ApiError
          ? erro.message
          : "Não foi possível salvar o registro clínico.";
      mostrarNotificacao("erro", mensagem);
    },
  });

  const evolucaoMutation = useMutation({
    mutationFn: (resumo: string) =>
      registrarEvolucao(
        pacienteId,
        pacienteAtual?.prontuarioId ?? pacienteId,
        resumo,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prontuario", pacienteId] });
      mostrarNotificacao("sucesso", "Evolução clínica registrada no histórico.");
    },
    onError: () => {
      mostrarNotificacao("erro", "Erro ao registrar evolução clínica.");
    },
  });

  function selecionarPaciente(novoId: string) {
    setAcessoNegadoSimulado(false);
    setPacienteId(novoId);
    router.push(novoId ? `/prontuario/${novoId}` : "/prontuario");
  }

  function abrirModalCid(alvo: "principal" | "secundario") {
    setAlvoCid(alvo);
    setModalCidAberto(true);
  }

  const primeiroPacienteId = pacientesLista[0]?.id ?? "1";

  return (
    <div className="min-h-screen bg-creme text-verde-profundo">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-verde-acinzentado">
              ÁREA CLÍNICA · ACESSO RESTRITO
            </p>
            <h1 className="fonte-titulo mt-1 text-3xl font-bold tracking-tight text-verde-profundo">
              Prontuário e CID
            </h1>
            <p className="mt-1 text-sm text-verde-acinzentado">
              Registro clínico sigiloso do paciente responsável.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                value={pacienteId}
                onChange={(e) => selecionarPaciente(e.target.value)}
                aria-label="Selecionar paciente"
                className="appearance-none rounded-xl border border-salvia-claro bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-verde-profundo outline-none focus:border-verde-kallos cursor-pointer"
              >
                <option value="">Selecione um paciente</option>
                {pacientesLista.map((paciente) => (
                  <option key={paciente.id} value={paciente.id}>
                    {paciente.nome}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-verde-acinzentado" />
            </div>

            <button
              type="button"
              onClick={() => setAcessoNegadoSimulado(!acessoNegadoSimulado)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                mostrarAcessoNegado
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-salvia-claro bg-white text-verde-acinzentado hover:bg-salvia-claro/40"
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              Simular acesso 403
            </button>
          </div>
        </header>

        {mostrarAcessoNegado ? (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-white px-6 py-16 text-center shadow-xs">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-700">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h2 className="fonte-titulo text-lg font-bold text-verde-profundo">
              Acesso negado ao prontuário (Erro 403)
            </h2>
            <p className="mt-1 max-w-md text-xs text-verde-acinzentado">
              Este prontuário é restrito ao psicólogo vinculado ao paciente.
              Nenhum dado clínico foi exibido.
            </p>
            <button
              type="button"
              onClick={() => selecionarPaciente("")}
              className="mt-5 rounded-xl bg-verde-kallos px-4 py-2 text-xs font-medium text-white hover:bg-verde-profundo transition-colors cursor-pointer"
            >
              Voltar à seleção de paciente
            </button>
          </section>
        ) : !pacienteId ? (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-salvia-claro bg-white px-6 py-16 text-center shadow-xs">
            <div className="mb-3 flex h-10 w-10 items-center justify-center text-verde-kallos">
              <ScanFace className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <h2 className="fonte-titulo text-lg font-bold text-verde-profundo">
              Selecione um paciente
            </h2>
            <p className="mt-1 text-xs text-verde-acinzentado">
              Escolha um paciente acima para abrir o prontuário clínico
              correspondente.
            </p>
          </section>
        ) : isLoading ? (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-pulse">
            <div className="h-80 rounded-2xl border border-salvia-claro bg-white p-6 lg:col-span-7">
              <div className="h-6 w-48 rounded bg-salvia-claro" />
              <div className="mt-3 h-4 w-64 rounded bg-salvia-claro/70" />
              <div className="mt-8 h-36 rounded-xl bg-creme" />
            </div>
            <div className="h-64 rounded-2xl border border-salvia-claro bg-white p-6 lg:col-span-5">
              <div className="h-6 w-40 rounded bg-salvia-claro" />
              <div className="mt-6 h-10 rounded-xl bg-creme" />
              <div className="mt-4 h-10 rounded-xl bg-creme" />
            </div>
          </section>
        ) : isError || !pacienteAtual ? (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-salvia-claro bg-white px-6 py-16 text-center shadow-xs">
            <AlertCircle className="mb-3 h-8 w-8 text-red-600" />
            <h2 className="fonte-titulo text-lg font-bold text-verde-profundo">
              Não foi possível carregar o prontuário
            </h2>
            <p className="mt-1 text-xs text-verde-acinzentado">
              Verifique sua conexão e tente novamente.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 rounded-xl bg-verde-kallos px-4 py-2 text-xs font-medium text-white hover:bg-verde-profundo transition-colors cursor-pointer"
            >
              Tentar novamente
            </button>
          </section>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <ProntuarioAbasCard
              paciente={pacienteAtual}
              anamnese={anamnese}
              observacoes={observacoes}
              salvando={salvarMutation.isPending}
              registrandoEvolucao={evolucaoMutation.isPending}
              onChangeAnamnese={setAnamnese}
              onChangeObservacoes={setObservacoes}
              onSalvar={() => salvarMutation.mutate()}
              onRegistrarEvolucao={(resumo) => evolucaoMutation.mutate(resumo)}
            />

            <ClassificacaoCidCard
              cidPrincipal={cidPrincipal}
              cidSecundario={cidSecundario}
              onChangeCidPrincipal={setCidPrincipal}
              onChangeCidSecundario={setCidSecundario}
              onAbrirBuscaCid={abrirModalCid}
            />
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-salvia-claro bg-white px-6 py-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-verde-profundo">
              Fluxos e estados
            </h3>
            <span className="text-[11px] text-verde-acinzentado">Tela 06</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (!pacienteId) selecionarPaciente(primeiroPacienteId);
                abrirModalCid("principal");
              }}
              className="rounded-lg border border-salvia-claro bg-creme/60 px-3 py-1.5 text-xs text-verde-profundo hover:bg-salvia-claro/50 transition-colors cursor-pointer"
            >
              Buscar CID{" "}
              <span className="fonte-codigo ml-1 text-[11px] text-verde-acinzentado">
                RF-F21
              </span>
            </button>

            <button
              type="button"
              onClick={() => selecionarPaciente(primeiroPacienteId)}
              className="rounded-lg border border-salvia-claro bg-creme/60 px-3 py-1.5 text-xs text-verde-profundo hover:bg-salvia-claro/50 transition-colors cursor-pointer"
            >
              Editar registro clínico{" "}
              <span className="fonte-codigo ml-1 text-[11px] text-verde-acinzentado">
                RF-F22
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAcessoNegadoSimulado(true)}
              className="rounded-lg border border-salvia-claro bg-creme/60 px-3 py-1.5 text-xs text-verde-profundo hover:bg-salvia-claro/50 transition-colors cursor-pointer"
            >
              Acesso negado{" "}
              <span className="fonte-codigo ml-1 text-[11px] text-verde-acinzentado">
                RF-F25
              </span>
            </button>
          </div>
        </section>
      </div>

      <ModalBuscaCid
        aberto={modalCidAberto}
        alvo={alvoCid}
        onTrocarAlvo={setAlvoCid}
        onFechar={() => setModalCidAberto(false)}
        onSelecionarCid={(cid) => {
          if (alvoCid === "principal") {
            setCidPrincipal(cid);
          } else {
            setCidSecundario(cid);
          }
          mostrarNotificacao(
            "sucesso",
            `CID "${cid}" associado como ${alvoCid === "principal" ? "principal" : "secundário"}.`,
          );
        }}
      />
    </div>
  );
}
