"use client";

import { useState } from "react";
import { Lock, Plus, Save } from "lucide-react";
import type { ProntuarioPaciente } from "@/types/prontuario";
import type { SessaoConcluidaOpcao } from "@/services/prontuario/prontuarioService";

interface ProntuarioAbasCardProps {
  paciente: ProntuarioPaciente;
  anamnese: string;
  observacoes: string;
  salvando: boolean;
  registrandoEvolucao: boolean;
  sessoesConcluidas: SessaoConcluidaOpcao[];
  onChangeAnamnese: (texto: string) => void;
  onChangeObservacoes: (texto: string) => void;
  onSalvar: () => void;
  onRegistrarEvolucao: (resumo: string, sessaoId: string) => void;
}

const ABAS = [
  { id: "anamnese", label: "Anamnese" },
  { id: "observacoes", label: "Observações gerais" },
  { id: "evolucoes", label: "Evoluções" },
] as const;

export function ProntuarioAbasCard({
  paciente,
  anamnese,
  observacoes,
  salvando,
  registrandoEvolucao,
  sessoesConcluidas,
  onChangeAnamnese,
  onChangeObservacoes,
  onSalvar,
  onRegistrarEvolucao,
}: ProntuarioAbasCardProps) {
  const [abaAtiva, setAbaAtiva] = useState<"anamnese" | "observacoes" | "evolucoes">("anamnese");
  const [novaEvolucao, setNovaEvolucao] = useState("");
  const [sessaoId, setSessaoId] = useState("");

  function enviarEvolucao() {
    if (!novaEvolucao.trim() || !sessaoId) return;
    onRegistrarEvolucao(novaEvolucao.trim(), sessaoId);
    setNovaEvolucao("");
  }

  return (
    <section className="rounded-2xl border border-salvia-claro bg-white p-6 shadow-xs lg:col-span-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="fonte-titulo text-xl font-bold text-verde-profundo">
            {paciente.nome}
          </h2>
          <p className="mt-0.5 text-xs text-verde-acinzentado">
            Prontuário aberto em {paciente.dataAbertura} · última evolução em{" "}
            {paciente.ultimaEvolucao}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-salvia-claro bg-creme px-3 py-1 text-xs font-medium text-verde-kallos">
          <span className="h-1.5 w-1.5 rounded-full bg-verde-kallos" />
          <Lock className="h-3 w-3" />
          Sigiloso
        </span>
      </div>

      <div className="mt-6 flex gap-6 border-b border-salvia-claro text-xs font-medium">
        {ABAS.map((aba) => {
          const ativa = abaAtiva === aba.id;
          return (
            <button
              key={aba.id}
              type="button"
              onClick={() => setAbaAtiva(aba.id)}
              className={`pb-3 transition-colors cursor-pointer ${
                ativa
                  ? "border-b-2 border-verde-kallos font-semibold text-verde-profundo"
                  : "text-verde-acinzentado hover:text-verde-profundo"
              }`}
            >
              {aba.label}
            </button>
          );
        })}
      </div>

      {abaAtiva === "anamnese" && (
        <div className="mt-5">
          <div className="mb-4 rounded-xl bg-salvia-claro/60 px-4 py-3 text-xs text-verde-acinzentado">
            Registrar o histórico inicial do paciente e as informações coletadas
            durante a avaliação.
          </div>

          <textarea
            rows={6}
            value={anamnese}
            onChange={(e) => onChangeAnamnese(e.target.value)}
            placeholder="Registre o histórico clínico inicial do paciente..."
            aria-label="Texto da anamnese"
            className="w-full rounded-xl border border-transparent bg-transparent p-1 text-sm leading-relaxed text-verde-profundo placeholder:text-verde-acinzentado/70 outline-none focus:border-salvia-claro focus:bg-creme/40 focus:p-3 transition-all"
          />

          <div className="mt-4 border-t border-salvia-claro pt-4">
            <button
              type="button"
              disabled={salvando}
              onClick={onSalvar}
              className="inline-flex items-center gap-2 rounded-xl bg-verde-kallos px-4 py-2.5 text-xs font-medium text-white hover:bg-verde-profundo disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {salvando ? "Salvando..." : "Salvar registro"}
            </button>
          </div>
        </div>
      )}

      {abaAtiva === "observacoes" && (
        <div className="mt-5">
          <div className="mb-4 rounded-xl bg-salvia-claro/60 px-4 py-3 text-xs text-verde-acinzentado">
            Anotações gerais sobre o acompanhamento, frequência e combinados
            terapêuticos.
          </div>

          <textarea
            rows={5}
            value={observacoes}
            onChange={(e) => onChangeObservacoes(e.target.value)}
            placeholder="Adicione observações gerais sobre o acompanhamento..."
            aria-label="Observações gerais"
            className="w-full rounded-xl border border-salvia-claro bg-creme/30 p-3 text-sm leading-relaxed text-verde-profundo placeholder:text-verde-acinzentado/70 outline-none focus:border-verde-kallos"
          />

          <div className="mt-4 border-t border-salvia-claro pt-4">
            <button
              type="button"
              disabled={salvando}
              onClick={onSalvar}
              className="inline-flex items-center gap-2 rounded-xl bg-verde-kallos px-4 py-2.5 text-xs font-medium text-white hover:bg-verde-profundo disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              {salvando ? "Salvando..." : "Salvar registro"}
            </button>
          </div>
        </div>
      )}

      {abaAtiva === "evolucoes" && (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-salvia-claro bg-creme/40 p-3.5">
            <label className="block text-xs font-semibold text-verde-profundo">
              Nova evolução
            </label>
            <select
              value={sessaoId}
              onChange={(e) => setSessaoId(e.target.value)}
              aria-label="Sessão concluída"
              className="mt-2 w-full rounded-lg border border-salvia-claro bg-white p-2.5 text-xs"
            >
              <option value="">Selecione uma sessão concluída</option>
              {sessoesConcluidas.map((sessao) => (
                <option key={sessao.id} value={sessao.id}>{sessao.rotulo}</option>
              ))}
            </select>
            <textarea
              rows={3}
              value={novaEvolucao}
              onChange={(e) => setNovaEvolucao(e.target.value)}
              placeholder="Descreva a evolução clínica da sessão..."
              className="mt-2 w-full rounded-lg border border-salvia-claro bg-white p-2.5 text-xs text-verde-profundo outline-none focus:border-verde-kallos"
            />
            <button
              type="button"
              disabled={registrandoEvolucao || !sessaoId || !novaEvolucao.trim()}
              onClick={enviarEvolucao}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-verde-kallos px-3 py-1.5 text-xs font-medium text-white hover:bg-verde-profundo disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {registrandoEvolucao ? "Registrando..." : "Registrar evolução"}
            </button>
          </div>

          <div className="space-y-2.5">
            {paciente.evolucoes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-salvia-claro p-5 text-center text-xs text-verde-acinzentado">
                Nenhuma evolução clínica registrada até o momento.
              </div>
            ) : (
              paciente.evolucoes.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-salvia-claro p-3.5"
                >
                  <div className="flex items-center justify-between text-xs text-verde-acinzentado">
                    <span className="font-semibold text-verde-profundo">
                      {ev.sessao}
                    </span>
                    <span className="fonte-codigo">{ev.data}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-verde-profundo/90">
                    {ev.resumo}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
