import type { PaymentMethod } from "./pagamentos";

export type StatusAssinatura =
  | "ACTIVE"
  | "CANCELLED"
  | "OVERDUE"
  | "PENDING";

export type ClienteAssinatura = {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
};

export type PlanoAssinatura = {
  id: number;
  nome: string;
  preco: number;
};

export type Assinatura = {
  id: number;

  client_id: number;

  plano_id: number;

  status: StatusAssinatura;

  data_inicio: string;

  data_ultimo_pagamento: string | null;

  proximo_vencimento: string | null;

  criado_em: string;

  atualizado_em: string;

  cliente: ClienteAssinatura;

  plano: PlanoAssinatura;
};

export type NovaAssinatura = {
  cliente_id: number;
  plano_id: number;
};

export type ConfirmacaoPagamentoAssinatura = {
  metodo: PaymentMethod;
  obs: string;
};