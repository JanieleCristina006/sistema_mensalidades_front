import { z } from "zod";

export const clienteEditSchema = z.object({
  nome: z.string().min(3, "Nome muito curto"),
  email: z.string().email("Email inválido"),

  cpf: z
    .string()
    .min(11, "CPF inválido")
    .max(14, "CPF inválido"),

  telefone: z
    .string()
    .min(10, "Telefone inválido")
    .max(15, "Telefone inválido"),
});