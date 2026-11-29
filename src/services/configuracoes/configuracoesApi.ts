import { fetchApi } from "@/services/api";
import type {
  AtualizarConsultorioDTO,
  AtualizarConsultorioPayload,
  AtualizarPerfilDTO,
  ConsultorioDTO,
  PerfilProfissionalDTO,
} from "@/types/configuracoes/configuracoes";

const USAR_MOCKS = process.env.NEXT_PUBLIC_CONFIGURACOES_MOCKS !== "false";
const ATRASO_MOCK_MS = 350;

let perfilMock: PerfilProfissionalDTO = {
  id: "psi-001",
  nome: "Dr. Rafael Pimentel",
  crp: "06/148920",
  telefone: "(81) 99999-9999",
  email: "rafael.pimentel@kallospsi.com.br",
  especialidade: "Psicologia clínica",
};

let consultorioMock: ConsultorioDTO = {
  id: "con-001",
  razaoSocial: "Kallos Psi Psicologia Ltda.",
  endereco: "Rua das Acácias, 120 - Recife, PE",
  telefone: "(81) 3333-4444",
  valorPadraoSessao: 220,
  logoUrl: null,
};

function aguardarMock() {
  return new Promise((resolve) => setTimeout(resolve, ATRASO_MOCK_MS));
}

function arquivoParaDataUrl(arquivo: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onload = () => resolve(String(leitor.result));
    leitor.onerror = () => reject(new Error("Não foi possível ler o logotipo."));
    leitor.readAsDataURL(arquivo);
  });
}

export async function buscarPerfilProfissional(
  psicologoId: string,
): Promise<PerfilProfissionalDTO> {
  if (!USAR_MOCKS) {
    return fetchApi<PerfilProfissionalDTO>(`/psicologos/${psicologoId}`);
  }

  await aguardarMock();
  return { ...perfilMock, id: psicologoId };
}

export async function atualizarPerfilProfissional(
  psicologoId: string,
  dados: AtualizarPerfilDTO,
): Promise<PerfilProfissionalDTO> {
  if (!USAR_MOCKS) {
    return fetchApi<PerfilProfissionalDTO>(`/psicologos/${psicologoId}`, {
      method: "PUT",
      body: JSON.stringify(dados),
    });
  }

  await aguardarMock();
  perfilMock = { id: psicologoId, ...dados };
  return { ...perfilMock };
}

export async function buscarConsultorio(): Promise<ConsultorioDTO> {
  if (!USAR_MOCKS) {
    return fetchApi<ConsultorioDTO>("/consultorio");
  }

  await aguardarMock();
  return { ...consultorioMock };
}

async function enviarLogotipo(logotipo: File): Promise<string> {
  if (USAR_MOCKS) {
    return arquivoParaDataUrl(logotipo);
  }

  const corpo = new FormData();
  corpo.append("logotipo", logotipo);
  const resposta = await fetchApi<{ logoUrl: string }>("/consultorio/logo", {
    method: "PUT",
    body: corpo,
  });
  return resposta.logoUrl;
}

export async function atualizarConsultorio(
  payload: AtualizarConsultorioPayload,
): Promise<ConsultorioDTO> {
  const { dados, logotipo, removerLogotipo } = payload;

  if (!USAR_MOCKS) {
    const consultorio = await fetchApi<ConsultorioDTO>("/consultorio", {
      method: "PUT",
      body: JSON.stringify(dados),
    });

    if (logotipo) {
      return { ...consultorio, logoUrl: await enviarLogotipo(logotipo) };
    }

    return { ...consultorio, logoUrl: removerLogotipo ? null : consultorio.logoUrl };
  }

  await aguardarMock();
  let logoUrl = consultorioMock.logoUrl;
  if (logotipo) logoUrl = await enviarLogotipo(logotipo);
  if (removerLogotipo) logoUrl = null;

  consultorioMock = { ...consultorioMock, ...dados, logoUrl };
  return { ...consultorioMock };
}
