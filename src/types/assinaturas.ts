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
  cpf?: string;
};

export type PlanoAssinatura = {
  id: number;
  nome: string;
  preco: number | string;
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

  client: ClienteAssinatura;

  plano: PlanoAssinatura;
};

export type NovaAssinatura = {
  id_plano: number;
};

export type ConfirmacaoPagamentoAssinatura = {
  metodo: PaymentMethod;
  obs: string;
};
