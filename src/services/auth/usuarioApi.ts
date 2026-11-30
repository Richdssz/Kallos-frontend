import { fetchApi } from '@/services/api';

export interface UsuarioMeDTO {
  id: string;
  psicologoId: number | null;
  nome: string;
  crp: string | null;
  email: string;
  papel: 'ADMIN' | 'PSICOLOGO';
  ativo: boolean;
}

export function buscarUsuarioAtual(token?: string): Promise<UsuarioMeDTO> {
  return fetchApi<UsuarioMeDTO>('/usuarios/me', { token });
}