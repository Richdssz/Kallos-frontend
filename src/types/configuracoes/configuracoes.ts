export interface PerfilProfissionalDTO {
  id: string;
  nome: string;
  crp: string;
  telefone: string;
  email: string;
  especialidade: string;
}

export type AtualizarPerfilDTO = Omit<PerfilProfissionalDTO, "id">;

export interface ConsultorioDTO {
  id: string;
  razaoSocial: string;
  endereco: string;
  telefone: string;
  valorPadraoSessao: number;
  logoUrl: string | null;
}

export type AtualizarConsultorioDTO = Omit<ConsultorioDTO, "id" | "logoUrl">;

export interface AtualizarConsultorioPayload {
  dados: AtualizarConsultorioDTO;
  logotipo?: File | null;
  removerLogotipo?: boolean;
}
