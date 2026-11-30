import { fetchApi } from "@/services/api";
import {
  buscarPacientePorId,
  listarPacientes,
} from "@/services/pacientes/pacientesService";
import type { EvolucaoClinica, ProntuarioPaciente } from "@/types/prontuario";

interface ProntuarioApiDTO {
  id: number;
  pacienteId: number;
  abertoEm: string;
  anamnese: string | null;
  observacoesGerais: string | null;
  cidPrincipal: string | null;
  descricaoCidPrincipal: string | null;
  cidSecundario: string | null;
  descricaoCidSecundario: string | null;
  atualizadoEm?: string | null;
}

interface EvolucaoApiDTO {
  id: number;
  prontuarioId: number;
  sessaoId: number;
  conteudo: string;
  criadoEm: string;
}

interface Pagina<T> {
  content: T[];
  last: boolean;
}

interface SessaoApiDTO {
  id: number;
  data?: string | null;
  horario?: string | null;
  inicioEm?: string | null;
  status: string;
  psicologoId?: number | null;
  modalidade: string;
}

export interface PacienteOpcao { id: string; nome: string }
export interface SessaoConcluidaOpcao { id: string; rotulo: string }
export interface ProntuarioCompleto extends ProntuarioPaciente {
  prontuarioId: string;
  sessoesConcluidas: SessaoConcluidaOpcao[];
}
export interface DadosAtualizacaoProntuario {
  prontuarioId: string;
  anamnese: string;
  observacoes: string;
  cidPrincipal: string;
  cidSecundario: string;
}

function formatarDataCurta(dataIso?: string | null): string {
  if (!dataIso) return "—";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" }).format(new Date(dataIso));
}

function formatarHorario(dataIso?: string | null): string {
  if (!dataIso || !dataIso.includes("T")) return "";
  return dataIso.split("T")[1].slice(0, 5);
}

function montarTextoCid(codigo?: string | null, descricao?: string | null): string {
  const cod = codigo?.trim() ?? "";
  const desc = descricao?.trim() ?? "";
  return cod && desc ? `${cod} — ${desc}` : cod || desc;
}

function separarTextoCid(texto: string): { codigo: string; descricao: string } {
  const limpo = texto.trim();
  const partes = limpo.split(/\s*[—–-]\s*/);
  return partes.length >= 2
    ? { codigo: partes[0].trim().slice(0, 12), descricao: partes.slice(1).join(" - ").trim().slice(0, 240) }
    : { codigo: limpo.slice(0, 12), descricao: "" };
}

async function listarEvolucoes(prontuarioId: number): Promise<EvolucaoApiDTO[]> {
  const resultado: EvolucaoApiDTO[] = [];
  let pagina = 0;
  while (true) {
    const resposta = await fetchApi<Pagina<EvolucaoApiDTO>>(`/evolucoes?prontuarioId=${prontuarioId}&page=${pagina}&size=100`);
    resultado.push(...resposta.content);
    if (resposta.last) return resultado;
    pagina++;
  }
}

function converterEvolucao(dto: EvolucaoApiDTO): EvolucaoClinica {
  return { id: String(dto.id), data: formatarDataCurta(dto.criadoEm), sessao: `Sessão #${dto.sessaoId}`, resumo: dto.conteudo };
}

export async function listarPacientesParaProntuario(): Promise<PacienteOpcao[]> {
  const pagina = await listarPacientes({ page: 0, size: 100 });
  return pagina.content.map((p) => ({ id: String(p.id), nome: p.nome }));
}

export async function buscarProntuario(pacienteId: string): Promise<ProntuarioCompleto> {
  const [dto, pacienteInfo, sessoesPaciente, usuarioAtual] = await Promise.all([
    fetchApi<ProntuarioApiDTO>(`/prontuarios/paciente/${pacienteId}`),
    buscarPacientePorId(pacienteId).catch(() => null),
    fetchApi<SessaoApiDTO[]>(`/pacientes/${pacienteId}/sessoes`).catch(() => []),
    fetchApi<{ psicologoId?: number | null }>("/usuarios/me").catch(() => null),
  ]);
  const evolucoes = (await listarEvolucoes(dto.id)).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  const psicologoLogadoId = usuarioAtual?.psicologoId ?? null;
  const sessoesConcluidas = sessoesPaciente
    .filter((sessao) => {
      const concluida = sessao.status.toUpperCase() === "CONCLUIDA";
      const pertenceAoPsicologo =
        psicologoLogadoId === null ||
        sessao.psicologoId == null ||
        Number(sessao.psicologoId) === Number(psicologoLogadoId);
      return concluida && pertenceAoPsicologo;
    })
    .map((sessao) => {
      const data = formatarDataCurta(sessao.data ?? sessao.inicioEm);
      const horario = sessao.horario?.trim() || formatarHorario(sessao.inicioEm);
      return {
        id: String(sessao.id),
        rotulo: `Sessão #${sessao.id} · ${data}${horario ? ` às ${horario}` : ""} (${sessao.modalidade})`,
      };
    });
  return {
    id: String(dto.pacienteId), prontuarioId: String(dto.id),
    nome: pacienteInfo?.nome ?? `Paciente #${dto.pacienteId}`,
    dataAbertura: formatarDataCurta(dto.abertoEm),
    ultimaEvolucao: evolucoes[0] ? formatarDataCurta(evolucoes[0].criadoEm) : formatarDataCurta(dto.atualizadoEm ?? dto.abertoEm),
    anamnese: dto.anamnese ?? "", observacoes: dto.observacoesGerais ?? "",
    cidPrincipal: montarTextoCid(dto.cidPrincipal, dto.descricaoCidPrincipal),
    cidSecundario: montarTextoCid(dto.cidSecundario, dto.descricaoCidSecundario),
    evolucoes: evolucoes.map(converterEvolucao),
    sessoesConcluidas,
  };
}

export async function atualizarProntuario(_pacienteId: string, dados: DadosAtualizacaoProntuario): Promise<void> {
  const principal = separarTextoCid(dados.cidPrincipal);
  const secundario = separarTextoCid(dados.cidSecundario);
  await fetchApi<ProntuarioApiDTO>(`/prontuarios/${dados.prontuarioId}`, {
    method: "PUT",
    body: JSON.stringify({
      anamnese: dados.anamnese, observacoesGerais: dados.observacoes,
      cidPrincipal: principal.codigo, descricaoCidPrincipal: principal.descricao,
      cidSecundario: secundario.codigo, descricaoCidSecundario: secundario.descricao,
    }),
  });
}

export async function registrarEvolucao(
  _pacienteId: string,
  prontuarioId: string,
  sessaoId: string,
  resumo: string,
): Promise<EvolucaoClinica> {
  const resposta = await fetchApi<EvolucaoApiDTO>("/evolucoes", {
    method: "POST",
    body: JSON.stringify({ prontuarioId: Number(prontuarioId), sessaoId: Number(sessaoId), conteudo: resumo }),
  });
  return converterEvolucao(resposta);
}

export function buscarCatalogoCid(termo: string): Promise<string[]> {
  return fetchApi<string[]>(`/cid?termo=${encodeURIComponent(termo)}`);
}
