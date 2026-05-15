export type PaymentStatus =
  | "FAILED"
  | "PAID"
  | "PENDING"
  | "REFUNDED";

export type PaymentMethod = "CREDIT_CARD" | "PIX";

export type Pagamento = {
  assinatura_id: number;
  clienteNome: string;
  criado_em: string;
  data_pagamento: string | null;
  id: number;
  metodo: PaymentMethod | null;
  obs: string | null;
  planoNome: string;
  referenciaAno: number;
  referenciaMes: number;
  status: PaymentStatus;
  valor: number;
};
