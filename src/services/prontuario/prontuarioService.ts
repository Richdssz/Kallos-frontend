import { fetchApi } from "@/services/api";
import { listarPacientes } from "@/services/pacientes/pacientesService";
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
  data: string;
  horario: string;
  status: string;
  psicologoId: number;
}

export interface PacienteOpcao { id: string; nome: string }
export interface SessaoConcluidaOpcao { id: string; rotulo: string }
export interface ProntuarioCompleto extends ProntuarioPaciente { prontuarioId: string }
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

export async function buscarSessoesConcluidas(
  pacienteId: string,
  psicologoId: string,
): Promise<SessaoConcluidaOpcao[]> {
  const sessoes = await fetchApi<SessaoApiDTO[]>(`/pacientes/${pacienteId}/sessoes`);
  return sessoes.filter(
    (s) => s.status === "Concluida" && String(s.psicologoId) === psicologoId,
  )
    .map((s) => ({ id: String(s.id), rotulo: `${s.data} às ${s.horario} · Sessão #${s.id}` }));
}

export async function buscarProntuario(pacienteId: string, nomePaciente = ""): Promise<ProntuarioCompleto> {
  const dto = await fetchApi<ProntuarioApiDTO>(`/prontuarios/paciente/${pacienteId}`);
  const evolucoes = (await listarEvolucoes(dto.id)).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
  return {
    id: String(dto.pacienteId), prontuarioId: String(dto.id),
    nome: nomePaciente || `Paciente #${dto.pacienteId}`,
    dataAbertura: formatarDataCurta(`${dto.abertoEm}T12:00:00-03:00`),
    ultimaEvolucao: formatarDataCurta(evolucoes[0]?.criadoEm),
    anamnese: dto.anamnese ?? "", observacoes: dto.observacoesGerais ?? "",
    cidPrincipal: montarTextoCid(dto.cidPrincipal, dto.descricaoCidPrincipal),
    cidSecundario: montarTextoCid(dto.cidSecundario, dto.descricaoCidSecundario),
    evolucoes: evolucoes.map(converterEvolucao),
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

export async function registrarEvolucao(prontuarioId: string, sessaoId: string, resumo: string): Promise<EvolucaoClinica> {
  const resposta = await fetchApi<EvolucaoApiDTO>("/evolucoes", {
    method: "POST",
    body: JSON.stringify({ prontuarioId: Number(prontuarioId), sessaoId: Number(sessaoId), conteudo: resumo }),
  });
  return converterEvolucao(resposta);
}

export function buscarCatalogoCid(termo: string): Promise<string[]> {
  return fetchApi<string[]>(`/cid?termo=${encodeURIComponent(termo)}`);
}
