import { fetchApi } from "@/services/api";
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

export interface DadosAtualizacaoProntuario {
  anamnese: string;
  observacoes: string;
  cidPrincipal: string;
  cidSecundario: string;
}

export async function buscarProntuario(
  pacienteId: string,
): Promise<ProntuarioPaciente> {
  try {
    return await fetchApi<ProntuarioPaciente>(
      `/prontuarios/paciente/${pacienteId}`,
    );
  } catch {
    const encontrado = bancoLocal.find((p) => p.id === pacienteId);
    if (!encontrado) {
      throw new Error("Prontuário não encontrado para este paciente.");
    }
    return {
      ...encontrado,
      evolucoes: [...encontrado.evolucoes],
    };
  }
}

export async function atualizarProntuario(
  pacienteId: string,
  dados: DadosAtualizacaoProntuario,
): Promise<ProntuarioPaciente> {
  try {
    return await fetchApi<ProntuarioPaciente>(`/prontuarios/${pacienteId}`, {
      method: "PUT",
      body: JSON.stringify({
        anamnese: dados.anamnese,
        observacoesGerais: dados.observacoes,
        cidPrincipal: dados.cidPrincipal,
        cidSecundario: dados.cidSecundario,
      }),
    });
  } catch {
    const index = bancoLocal.findIndex((p) => p.id === pacienteId);
    if (index === -1) {
      throw new Error("Prontuário não encontrado.");
    }

    bancoLocal[index] = {
      ...bancoLocal[index],
      ...dados,
    };

    return {
      ...bancoLocal[index],
      evolucoes: [...bancoLocal[index].evolucoes],
    };
  }
}

export async function registrarEvolucao(
  pacienteId: string,
  resumo: string,
): Promise<EvolucaoClinica> {
  const novaEvolucao: EvolucaoClinica = {
    id: String(Date.now()),
    data: "Hoje",
    sessao: "Sessão concluída · Registro clínico",
    resumo,
  };

  try {
    return await fetchApi<EvolucaoClinica>("/evolucoes", {
      method: "POST",
      body: JSON.stringify({ prontuarioId: pacienteId, conteudo: resumo }),
    });
  } catch {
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
