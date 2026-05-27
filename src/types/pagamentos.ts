export type PaymentStatus =
  | "FAILED"
  | "PAID"
  | "PENDING"
  | "REFUNDED";

export type PaymentMethod = "CREDIT_CARD" | "PIX";

export type ApiPagamento = {
  assinatura_id?: number | null;
  assinaturaId?: number | null;
  cliente: string;
  cliente_cpf?: string | null;
  clienteCpf?: string | null;
  confirmado_em?: string | null;
  confirmadoEm?: string | null;
  cpf?: string | null;
  criado_em?: string | null;
  criadoEm?: string | null;
  data_pagamento?: string | null;
  dataPagamento?: string | null;
  id: number;
  id_assinatura?: number | null;
  idAssinatura?: number | null;
  metodo: string | null;
  obs?: string | null;
  observacao?: string | null;
  pago_em?: string | null;
  pagoEm?: string | null;
  plano: string;
  referencia: string;
  status: string;
  valor: number | string;
};

export type Pagamento = {
  assinatura_id?: number | null;
  cpfCliente?: string | null;
  clienteNome: string;
  criado_em?: string | null;
  data_pagamento?: string | null;
  id: number;
  metodo: PaymentMethod | null;
  obs?: string | null;
  planoNome: string;
  referencia: string;
  status: PaymentStatus;
  valor: number;
};
