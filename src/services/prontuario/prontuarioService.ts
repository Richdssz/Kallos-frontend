import { ApiError, fetchApi } from "@/services/api";
import {
  buscarPacientePorId,
  listarPacientes,
  listarSessoesPaciente,
} from "@/services/pacientes/pacientesService";
import {
  CATALOGO_CID,
  EvolucaoClinica,
  PACIENTES_PRONTUARIO,
  ProntuarioPaciente,
} from "@/mocks/prontuario/prontuario.mock";

const USAR_MOCK = process.env.NEXT_PUBLIC_USAR_MOCK === "true";

const bancoLocal: ProntuarioPaciente[] = PACIENTES_PRONTUARIO.map((item) => ({
  ...item,
  evolucoes: [...item.evolucoes],
}));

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
  atualizadoEm: string | null;
}

interface EvolucaoApiDTO {
  id: number;
  prontuarioId: number;
  sessaoId: number;
  conteudo: string;
  criadoEm: string;
}

interface PaginaApi<T> {
  content: T[];
}

export interface PacienteOpcao {
  id: string;
  nome: string;
}

export interface SessaoConcluidaOpcao {
  id: string;
  rotulo: string;
}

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
  const texto = dataIso.split("T")[0];
  const partes = texto.split("-");
  if (partes.length !== 3) return dataIso;

  const meses = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
  ];
  const mes = meses[Number(partes[1]) - 1] ?? partes[1];
  return `${partes[2]} ${mes} ${partes[0]}`;
}

function formatarHorario(dataIso?: string | null): string {
  if (!dataIso || !dataIso.includes("T")) return "";
  return dataIso.split("T")[1].slice(0, 5);
}

function montarTextoCid(codigo?: string | null, descricao?: string | null): string {
  const cod = codigo?.trim() ?? "";
  const desc = descricao?.trim() ?? "";
  if (cod && desc) return `${cod} — ${desc}`;
  return cod || desc;
}

function separarTextoCid(texto: string): { codigo: string; descricao: string } {
  const limpo = texto.trim();
  if (!limpo) return { codigo: "", descricao: "" };

  const partes = limpo.split(/\s*[—–-]\s*/);
  if (partes.length >= 2) {
    return {
      codigo: partes[0].trim().slice(0, 12),
      descricao: partes.slice(1).join(" - ").trim().slice(0, 240),
    };
  }

  return {
    codigo: limpo.slice(0, 12),
    descricao: "",
  };
}

export async function listarPacientesParaProntuario(): Promise<PacienteOpcao[]> {
  if (USAR_MOCK) {
    return bancoLocal.map((p) => ({ id: p.id, nome: p.nome }));
  }

  const pagina = await listarPacientes({ page: 0, size: 100 });
  return pagina.content.map((p) => ({
    id: String(p.id),
    nome: p.nome,
  }));
}

export async function buscarProntuario(
  pacienteId: string,
): Promise<ProntuarioCompleto> {
  if (USAR_MOCK) {
    const encontrado = bancoLocal.find((p) => p.id === pacienteId);
    if (!encontrado) {
      throw new ApiError(404, "Prontuário não encontrado para este paciente.");
    }
    return {
      ...encontrado,
      prontuarioId: encontrado.id,
      evolucoes: [...encontrado.evolucoes],
      sessoesConcluidas: [
        { id: "1", rotulo: "Sessão concluída · 10 nov 2026 às 14:00 (Presencial)" },
      ],
    };
  }

  const [dto, pacienteInfo, sessoesPaciente] = await Promise.all([
    fetchApi<ProntuarioApiDTO>(`/prontuarios/paciente/${pacienteId}`),
    buscarPacientePorId(pacienteId).catch(() => null),
    listarSessoesPaciente(pacienteId).catch(() => []),
  ]);

  const paginaEvolucoes = await fetchApi<PaginaApi<EvolucaoApiDTO>>(
    `/evolucoes?prontuarioId=${dto.id}&size=50`,
  );

  const sessoesPorId = new Map(
    sessoesPaciente.map((s) => [String(s.id), s]),
  );

  const sessoesConcluidas: SessaoConcluidaOpcao[] = sessoesPaciente
    .filter((s) => s.status.toUpperCase() === "CONCLUIDA")
    .map((s) => {
      const hora = formatarHorario(s.inicioEm);
      const dataFmt = formatarDataCurta(s.inicioEm);
      return {
        id: String(s.id),
        rotulo: `Sessão #${s.id} · ${dataFmt}${hora ? ` às ${hora}` : ""} (${s.modalidade})`,
      };
    });

  const evolucoes: EvolucaoClinica[] = (paginaEvolucoes.content ?? []).map((ev) => {
    const sessao = sessoesPorId.get(String(ev.sessaoId));
    const descricaoSessao = sessao
      ? `Sessão #${ev.sessaoId} · ${sessao.modalidade}`
      : `Sessão #${ev.sessaoId}`;

    return {
      id: String(ev.id),
      data: formatarDataCurta(ev.criadoEm),
      sessao: descricaoSessao,
      resumo: ev.conteudo,
    };
  });

  const dataUltimaEvolucao =
    evolucoes.length > 0
      ? evolucoes[0].data
      : formatarDataCurta(dto.atualizadoEm ?? dto.abertoEm);

  return {
    id: String(dto.pacienteId),
    prontuarioId: String(dto.id),
    nome: pacienteInfo?.nome ?? `Paciente #${dto.pacienteId}`,
    dataAbertura: formatarDataCurta(dto.abertoEm),
    ultimaEvolucao: dataUltimaEvolucao,
    anamnese: dto.anamnese ?? "",
    observacoes: dto.observacoesGerais ?? "",
    cidPrincipal: montarTextoCid(dto.cidPrincipal, dto.descricaoCidPrincipal),
    cidSecundario: montarTextoCid(dto.cidSecundario, dto.descricaoCidSecundario),
    evolucoes,
    sessoesConcluidas,
  };
}

export async function atualizarProntuario(
  pacienteId: string,
  dados: DadosAtualizacaoProntuario,
): Promise<void> {
  if (USAR_MOCK) {
    const index = bancoLocal.findIndex((p) => p.id === pacienteId);
    if (index === -1) {
      throw new ApiError(404, "Prontuário não encontrado.");
    }
    bancoLocal[index] = {
      ...bancoLocal[index],
      anamnese: dados.anamnese,
      observacoes: dados.observacoes,
      cidPrincipal: dados.cidPrincipal,
      cidSecundario: dados.cidSecundario,
    };
    return;
  }

  const principal = separarTextoCid(dados.cidPrincipal);
  const secundario = separarTextoCid(dados.cidSecundario);

  await fetchApi<ProntuarioApiDTO>(`/prontuarios/${dados.prontuarioId}`, {
    method: "PUT",
    body: JSON.stringify({
      anamnese: dados.anamnese,
      observacoesGerais: dados.observacoes,
      cidPrincipal: principal.codigo,
      descricaoCidPrincipal: principal.descricao,
      cidSecundario: secundario.codigo,
      descricaoCidSecundario: secundario.descricao,
    }),
  });
}

export async function registrarEvolucao(
  pacienteId: string,
  prontuarioId: string,
  sessaoId: string,
  conteudo: string,
): Promise<EvolucaoClinica> {
  if (USAR_MOCK) {
    const novaEvolucao: EvolucaoClinica = {
      id: String(Date.now()),
      data: "Hoje",
      sessao: `Sessão #${sessaoId} · Registro clínico`,
      resumo: conteudo,
    };
    const paciente = bancoLocal.find((p) => p.id === pacienteId);
    if (paciente) {
      paciente.evolucoes = [novaEvolucao, ...paciente.evolucoes];
      paciente.ultimaEvolucao = "Hoje";
    }
    return novaEvolucao;
  }

  const criada = await fetchApi<EvolucaoApiDTO>("/evolucoes", {
    method: "POST",
    body: JSON.stringify({
      prontuarioId: Number(prontuarioId),
      sessaoId: Number(sessaoId),
      conteudo,
    }),
  });

  return {
    id: String(criada.id),
    data: formatarDataCurta(criada.criadoEm),
    sessao: `Sessão #${criada.sessaoId}`,
    resumo: criada.conteudo,
  };
}

export async function buscarCatalogoCid(termo: string): Promise<string[]> {
  if (USAR_MOCK) {
    const filtro = termo.trim().toLowerCase();
    if (!filtro) return CATALOGO_CID;
    return CATALOGO_CID.filter((item) => item.toLowerCase().includes(filtro));
  }

  const query = encodeURIComponent(termo);
  return fetchApi<string[]>(`/cid?termo=${query}`);
}
