import type { PerfilAcesso } from "@/types/painel/painel";

export interface ContaTeste {
  nome: string;
  email: string;
  senha: string;
  perfil: PerfilAcesso;
}

export const CONTAS_DE_TESTE: readonly ContaTeste[] = [
  {
    nome: "Psicólogo",
    email: "psicologo.teste@kallospsi.local",
    senha: "Psicologo@123",
    perfil: "psicologo",
  },
  {
    nome: "Administrador",
    email: "administrador.teste@kallospsi.local",
    senha: "Administrador@123",
    perfil: "administrador",
  },
];

export const USAR_LOGIN_MOCK =
  process.env.NEXT_PUBLIC_USAR_LOGIN_MOCK === "true" ||
  (!process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export function validarContaTeste(
  email: string,
  senha: string,
): ContaTeste | undefined {
  const emailNormalizado = email.trim().toLowerCase();

  return CONTAS_DE_TESTE.find(
    (conta) => conta.email === emailNormalizado && conta.senha === senha,
  );
}
