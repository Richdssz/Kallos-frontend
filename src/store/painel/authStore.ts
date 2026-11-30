import { create } from 'zustand';
import type { UsuarioMeDTO } from '@/services/auth/usuarioApi';
import type {
  PerfilAcesso,
  SituacaoSessaoAuth,
  UsuarioAutenticado,
} from '@/types/painel/painel';

interface AuthState {
  usuario: UsuarioAutenticado | null;
  perfil: PerfilAcesso;
  situacao: SituacaoSessaoAuth;
  encerrarSessao: () => void;
  restaurarSessao: () => void;
  definirPerfil: (perfil: PerfilAcesso) => void;
  definirUsuarioReal: (dados: UsuarioMeDTO) => void;
  atualizarUsuario: (
    dados: Pick<
      UsuarioAutenticado,
      'nome' | 'crp' | 'telefone' | 'email' | 'especialidade'
    >,
  ) => void;
}

const USUARIO_PSICOLOGO: UsuarioAutenticado = {
  id: 'psi-001',
  nome: 'Dr. Rafael Pimentel',
  crp: '06/148920',
  telefone: '(81) 99999-9999',
  email: 'rafael.pimentel@kallospsi.com.br',
  especialidade: 'Psicologia clínica',
};

const USUARIO_ADMINISTRADOR: UsuarioAutenticado = {
  id: 'adm-001',
  nome: 'Marina Oliveira',
  crp: 'Gestão Administrativa',
  telefone: '(81) 3333-4444',
  email: 'administracao@kallospsi.com.br',
  especialidade: 'Administração',
};

export const useAuthStore = create<AuthState>((set) => ({
  usuario: null,
  perfil: 'psicologo',
  situacao: 'encerrada',
  encerrarSessao: () =>
    set({
      usuario: null,
      situacao: 'encerrada',
    }),
  restaurarSessao: () =>
    set((state) => ({
      usuario:
        state.perfil === 'administrador'
          ? USUARIO_ADMINISTRADOR
          : USUARIO_PSICOLOGO,
      situacao: 'autenticado',
    })),
  definirUsuarioReal: (dados) => set({
    perfil: dados.papel === 'ADMIN' ? 'administrador' : 'psicologo',
    situacao: 'autenticado',
    usuario: {
      id: String(dados.psicologoId ?? dados.id),
      nome: dados.nome,
      crp: dados.crp ?? '',
      telefone: '',
      email: dados.email,
      especialidade: '',
    },
  }),
  definirPerfil: (perfil) =>
    set({
      perfil,
      usuario:
        perfil === 'administrador' ? USUARIO_ADMINISTRADOR : USUARIO_PSICOLOGO,
      situacao: 'autenticado',
    }),
  atualizarUsuario: (dados) =>
    set((state) => ({
      usuario: state.usuario ? { ...state.usuario, ...dados } : null,
    })),
}));
