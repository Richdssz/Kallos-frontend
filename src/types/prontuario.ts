export interface EvolucaoClinica {
  id: string;
  data: string;
  sessao: string;
  resumo: string;
}

export interface ProntuarioPaciente {
  id: string;
  nome: string;
  dataAbertura: string;
  ultimaEvolucao: string;
  anamnese: string;
  observacoes: string;
  cidPrincipal: string;
  cidSecundario: string;
  evolucoes: EvolucaoClinica[];
}