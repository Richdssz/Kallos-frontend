import { create } from 'zustand';

interface ConsultorioState {
  nome: string;
  subtitulo: string;
  razaoSocial: string;
  endereco: string;
  telefone: string;
  valorPadraoSessao: number;
  logoUrl: string | null;
  possuiLogotipoPersonalizado: boolean;
  atualizarConsultorio: (dados: {
    razaoSocial: string;
    endereco: string;
    telefone: string;
    valorPadraoSessao: number;
    logoUrl?: string | null;
  }) => void;
}

export const useConsultorioStore = create<ConsultorioState>((set) => ({
  nome: 'Kallos Psi',
  subtitulo: 'Gestão clínica',
  razaoSocial: 'Kallos Psi Psicologia Ltda.',
  endereco: 'Rua das Acácias, 120 - Recife, PE',
  telefone: '(81) 3333-4444',
  valorPadraoSessao: 220,
  logoUrl: null,
  possuiLogotipoPersonalizado: false,
  atualizarConsultorio: (dados) =>
    set((state) => ({
      nome: dados.razaoSocial,
      razaoSocial: dados.razaoSocial,
      endereco: dados.endereco,
      telefone: dados.telefone,
      valorPadraoSessao: dados.valorPadraoSessao,
      logoUrl: dados.logoUrl === undefined ? state.logoUrl : dados.logoUrl,
      possuiLogotipoPersonalizado:
        dados.logoUrl === undefined
          ? state.possuiLogotipoPersonalizado
          : Boolean(dados.logoUrl),
    })),
}));
