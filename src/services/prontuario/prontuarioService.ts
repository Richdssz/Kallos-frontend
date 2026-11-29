import { ApiError, fetchApi } from "@/services/api";
import { listarPacientes } from "@/services/pacientes/pacientesService";
import {
  CATALOGO_CID,
  EvolucaoClinica,
  PACIENTES_PRONTUARIO,
  ProntuarioPaciente,
} from "@/mocks/prontuario/prontuario.mock";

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

export interface PacienteOpcao {
  id: string;
  nome: string;
}

export interface ProntuarioCompleto extends ProntuarioPaciente {
  prontuarioId: string;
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
  try {
    const pagina = await listarPacientes({ page: 0, size: 100 });
    return pagina.content.map((p) => ({
      id: String(p.id),
      nome: p.nome,
    }));
  } catch {
    return bancoLocal.map((p) => ({
      id: p.id,
      nome: p.nome,
    }));
  }
}

export async function buscarProntuario(
  pacienteId: string,
  nomePaciente = "",
): Promise<ProntuarioCompleto> {
  try {
    const dto = await fetchApi<ProntuarioApiDTO>(
      `/prontuarios/paciente/${pacienteId}`,
    );

    const mockExistente = bancoLocal.find((p) => p.id === pacienteId);

    return {
      id: String(dto.pacienteId),
      prontuarioId: String(dto.id),
      nome: nomePaciente || mockExistente?.nome || `Paciente #${dto.pacienteId}`,
      dataAbertura: formatarDataCurta(dto.abertoEm),
      ultimaEvolucao: formatarDataCurta(dto.atualizadoEm ?? dto.abertoEm),
      anamnese: dto.anamnese ?? "",
      observacoes: dto.observacoesGerais ?? "",
      cidPrincipal: montarTextoCid(dto.cidPrincipal, dto.descricaoCidPrincipal),
      cidSecundario: montarTextoCid(dto.cidSecundario, dto.descricaoCidSecundario),
      evolucoes: mockExistente?.evolucoes ?? [],
    };
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 403) {
      throw erro;
    }

    const encontrado = bancoLocal.find((p) => p.id === pacienteId);
    if (!encontrado) {
      throw new Error("Prontuário não encontrado para este paciente.");
    }
    return {
      ...encontrado,
      prontuarioId: encontrado.id,
      evolucoes: [...encontrado.evolucoes],
    };
  }
}

export async function atualizarProntuario(
  pacienteId: string,
  dados: DadosAtualizacaoProntuario,
): Promise<void> {
  const principal = separarTextoCid(dados.cidPrincipal);
  const secundario = separarTextoCid(dados.cidSecundario);

  try {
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
  } catch (erro) {
    if (erro instanceof ApiError && (erro.status === 403 || erro.status === 400)) {
      throw erro;
    }

    const index = bancoLocal.findIndex((p) => p.id === pacienteId);
    if (index === -1) {
      throw new Error("Prontuário não encontrado.");
    }

    bancoLocal[index] = {
      ...bancoLocal[index],
      anamnese: dados.anamnese,
      observacoes: dados.observacoes,
      cidPrincipal: dados.cidPrincipal,
      cidSecundario: dados.cidSecundario,
    };
  }
}

export async function registrarEvolucao(
  pacienteId: string,
  prontuarioId: string,
  resumo: string,
): Promise<EvolucaoClinica> {
  const novaEvolucao: EvolucaoClinica = {
    id: String(Date.now()),
    data: "Hoje",
    sessao: "Sessão concluída · Registro clínico",
    resumo,
  };

  try {
    await fetchApi("/evolucoes", {
      method: "POST",
      body: JSON.stringify({ prontuarioId: Number(prontuarioId), conteudo: resumo }),
    });
    return novaEvolucao;
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 403) {
      throw erro;
    }

    const paciente = bancoLocal.find((p) => p.id === pacienteId);
    if (paciente) {
      paciente.evolucoes = [novaEvolucao, ...paciente.evolucoes];
      paciente.ultimaEvolucao = "Hoje";
    }
    return novaEvolucao;
  }
}

export async function buscarCatalogoCid(termo: string): Promise<string[]> {
  try {
    const query = encodeURIComponent(termo);
    return await fetchApi<string[]>(`/cid?termo=${query}`);
  } catch {
    const filtro = termo.trim().toLowerCase();
    if (!filtro) return CATALOGO_CID;
    return CATALOGO_CID.filter((item) => item.toLowerCase().includes(filtro));
  }
}
