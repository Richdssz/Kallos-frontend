"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/services/api";
import {
  atualizarConsultorio,
  atualizarPerfilProfissional,
  buscarConsultorio,
  buscarPerfilProfissional,
} from "@/services/configuracoes/configuracoesApi";
import { useAuthStore } from "@/store/painel/authStore";
import { useConsultorioStore } from "@/store/painel/consultorioStore";
import { useUiStore } from "@/store/uiStore";
import type {
  AtualizarConsultorioPayload,
  AtualizarPerfilDTO,
} from "@/types/configuracoes/configuracoes";

export const configuracoesKeys = {
  all: ["configuracoes"] as const,
  perfil: (psicologoId: string) =>
    ["configuracoes", "perfil", psicologoId] as const,
  consultorio: ["configuracoes", "consultorio"] as const,
};

function tentarNovamente(count: number, erro: unknown) {
  return erro instanceof ApiError && erro.status >= 500 && count < 1;
}

export function usePerfilProfissional(psicologoId: string) {
  return useQuery({
    queryKey: configuracoesKeys.perfil(psicologoId),
    queryFn: () => buscarPerfilProfissional(psicologoId),
    enabled: Boolean(psicologoId),
    retry: tentarNovamente,
  });
}

export function useConsultorio() {
  return useQuery({
    queryKey: configuracoesKeys.consultorio,
    queryFn: buscarConsultorio,
    retry: tentarNovamente,
  });
}

export function useAtualizarPerfil(psicologoId: string) {
  const queryClient = useQueryClient();
  const atualizarUsuario = useAuthStore((state) => state.atualizarUsuario);
  const mostrarNotificacao = useUiStore((state) => state.mostrarNotificacao);

  return useMutation({
    mutationFn: (dados: AtualizarPerfilDTO) =>
      atualizarPerfilProfissional(psicologoId, dados),
    onSuccess: (perfil) => {
      atualizarUsuario(perfil);
      queryClient.setQueryData(configuracoesKeys.perfil(psicologoId), perfil);
      mostrarNotificacao("sucesso", "Perfil profissional atualizado.");
    },
    onError: () => {
      mostrarNotificacao("erro", "Não foi possível salvar o perfil.");
    },
  });
}

export function useAtualizarConsultorio() {
  const queryClient = useQueryClient();
  const atualizarStore = useConsultorioStore(
    (state) => state.atualizarConsultorio,
  );
  const mostrarNotificacao = useUiStore((state) => state.mostrarNotificacao);

  return useMutation({
    mutationFn: (payload: AtualizarConsultorioPayload) =>
      atualizarConsultorio(payload),
    onSuccess: (consultorio) => {
      atualizarStore(consultorio);
      queryClient.setQueryData(configuracoesKeys.consultorio, consultorio);
      mostrarNotificacao("sucesso", "Dados do consultório atualizados.");
    },
    onError: () => {
      mostrarNotificacao("erro", "Não foi possível salvar o consultório.");
    },
  });
}
