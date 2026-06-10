import { z } from "zod";

const requiredString = (message: string) =>
  z.string().trim().min(1, message);

const moneyString = z
  .string()
  .trim()
  .refine((value) => Number(value) > 0, {
    message: "Informe um valor maior que zero",
  });

const fileSchema = z.instanceof(File, {
  message: "Selecione uma imagem",
});

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um email válido"),
  senha: requiredString("Informe a senha"),
});

export const recuperarSenhaSchema = z.object({
  email: z.string().trim().email("Informe um email válido"),
});

export const redefinirSenhaSchema = z
  .object({
    confirmarSenha: requiredString("Confirme a senha"),
    novaSenha: z
      .string()
      .trim()
      .min(6, "A senha deve ter pelo menos 6 caracteres"),
    token: requiredString("Informe o token de recuperação"),
  })
  .refine((data) => data.novaSenha === data.confirmarSenha, {
    message: "As senhas não conferem",
    path: ["confirmarSenha"],
  });

export const novoAdministradorSchema = z.object({
  avatar: fileSchema,
  email: z.string().trim().email("Informe um email válido"),
  nome: z.string().trim().min(3, "Informe o nome completo"),
  senha: z
    .string()
    .trim()
    .min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export const editarAdministradorSchema = z.object({
  email: z.string().trim().email("Informe um email válido"),
  nome: z.string().trim().min(3, "Informe o nome completo"),
});

export const novoPlanoSchema = z.object({
  banner: fileSchema,
  descricao: z.string().trim().min(3, "Informe a descrição"),
  nome: z.string().trim().min(2, "Informe o nome do plano"),
  preco: moneyString,
});

export const editarPlanoSchema = novoPlanoSchema.omit({
  banner: true,
});

export const novaAssinaturaSchema = z.object({
  clienteId: z.number().min(1, "Selecione um cliente"),
  planoId: z.number().min(1, "Selecione um plano"),
});

export const pagamentoSchema = z.object({
  metodo: z.enum(["PIX", "CREDIT_CARD"]),
  obs: z.string(),
});
