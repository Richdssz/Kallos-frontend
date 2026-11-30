import { fetchApi } from '@/services/api';
import type { IndicadoresPsicologo, RitmoMes, SessaoHoje } from '@/types/painel/painel';

interface SessaoHojeApi extends Omit<SessaoHoje, 'id' | 'pacienteId'> {
  id: number;
  pacienteId: number;
}

export function formatarNomePaciente(nomeCompleto: string, ocultarSobrenome: boolean): string {
  if (!ocultarSobrenome) return nomeCompleto;
  const partes = nomeCompleto.trim().split(/\s+/);
  if (partes.length <= 1) return nomeCompleto;
  return `${partes[0]} ${partes.slice(1).map((p) => `${p.charAt(0).toUpperCase()}.`).join(' ')}`;
}

export function buscarIndicadores(): Promise<IndicadoresPsicologo> {
  return fetchApi<IndicadoresPsicologo>('/painel/indicadores');
}

export async function buscarSessoesHoje(): Promise<SessaoHoje[]> {
  const sessoes = await fetchApi<SessaoHojeApi[]>('/painel/sessoes-hoje');
  return sessoes.map((sessao) => ({
    ...sessao,
    id: String(sessao.id),
    pacienteId: String(sessao.pacienteId),
  }));
}

export function buscarRitmoMes(): Promise<RitmoMes> {
  return fetchApi<RitmoMes>('/painel/ritmo-mes');
}