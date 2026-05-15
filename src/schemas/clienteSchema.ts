import { z } from "zod";

export const clienteSchema = z.object({
  nome: z
    .string()
    .min(3, "Nome muito curto")
    .refine((v) => v.trim().split(" ").length >= 2, {
      message: "Informe nome completo",
    }),

  email: z.string().email("Email inválido"),

  cpf: z
    .string()
    .refine((cpf) => cpf.replace(/\D/g, "").length === 11, {
      message: "CPF inválido",
    }),

  telefone: z
    .string()
    .refine((tel) => tel.replace(/\D/g, "").length >= 10, {
      message: "Telefone inválido",
    }),

  planoId: z.number().min(1, "Selecione um plano"),
});