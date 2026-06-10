import type { PaymentMethod, PaymentStatus } from "../../../types/pagamentos";

export type StatusAssinatura =
  | "ACTIVE"
  | "CANCELLED"
  | "OVERDUE"
  | "PENDING";

export type StatusAssinaturaFiltro =
  | StatusAssinatura
  | "SEM_ASSINATURA"
  | "todos";

export type Cliente = {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
  criado_em?: string;

  status: "ACTIVE" | "INACTIVE";
};

export type PlanoAssinatura = {
  id: number;
  nome: string;
  preco?: number | string;
};

export type PagamentoCliente = {
  assinatura_id?: number | string | null;
  criado_em?: string | null;
  data_pagamento?: string | null;
  id: number | string;
  metodo: PaymentMethod | string | null;
  obs?: string | null;
  pago_em?: string | null;
  referencia_ano?: number | string | null;
  referencia_mes?: number | string | null;
  status: PaymentStatus | string;
  valor: number | string;
};

export type AssinaturaCliente = {
  id: number;

  client_id: number;

  plano_id: number;

  status: StatusAssinatura;

  data_inicio: string;

  data_ultimo_pagamento: string | null;

  proximo_vencimento: string;

  criado_em: string;

  atualizado_em: string;

  pagamentos?: PagamentoCliente[];

  plano: PlanoAssinatura;
};

export type ClienteComStatusAssinatura =
  Cliente & {
    assinaturas: AssinaturaCliente[];
  };

export type NovoCliente =
  Omit<Cliente, "id" | "criado_em" | "status"> & {
    status?: Cliente["status"];
  };

export type NovoClienteComPlano =
  NovoCliente & {
    planoId: number;
  };
