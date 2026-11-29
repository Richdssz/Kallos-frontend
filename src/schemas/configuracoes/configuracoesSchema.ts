import { z } from "zod";

const telefoneSchema = z
  .string()
  .trim()
  .min(1, "Informe o telefone.")
  .refine(
    (telefone) => {
      const quantidadeDigitos = telefone.replace(/\D/g, "").length;
      return quantidadeDigitos === 10 || quantidadeDigitos === 11;
    },
    "Informe um telefone com DDD válido.",
  );

export const perfilSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, "Informe o nome completo.")
    .max(120, "O nome deve ter no máximo 120 caracteres."),
  crp: z
    .string()
    .trim()
    .regex(/^\d{2}\/\d{6}$/, "Use o formato 00/000000."),
  telefone: telefoneSchema,
  email: z
    .string()
    .trim()
    .min(1, "Informe o e-mail.")
    .email("Informe um e-mail válido."),
  especialidade: z
    .string()
    .trim()
    .min(2, "Informe a especialidade.")
    .max(100, "A especialidade deve ter no máximo 100 caracteres."),
});

export const consultorioSchema = z.object({
  razaoSocial: z
    .string()
    .trim()
    .min(3, "Informe a razão social.")
    .max(150, "A razão social deve ter no máximo 150 caracteres."),
  endereco: z
    .string()
    .trim()
    .min(5, "Informe o endereço completo.")
    .max(250, "O endereço deve ter no máximo 250 caracteres."),
  telefone: telefoneSchema,
  valorPadraoSessao: z
    .string()
    .trim()
    .min(1, "Informe o valor padrão da sessão.")
    .refine(
      (valor) => Number.isFinite(Number(valor)) && Number(valor) >= 0,
      "Informe um valor maior ou igual a zero.",
    ),
});

export type PerfilFormData = z.infer<typeof perfilSchema>;
export type ConsultorioFormData = z.infer<typeof consultorioSchema>;
