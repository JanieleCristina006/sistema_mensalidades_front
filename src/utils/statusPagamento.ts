import type { PaymentMethod, PaymentStatus } from "../types/pagamentos";

export const pagamentoStatusStyle: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  FAILED: {
    className: "bg-red-500/10 text-red-600 dark:text-red-400",
    label: "Falhou",
  },
  PAID: {
    className:
      "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    label: "Pago",
  },
  PENDING: {
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    label: "Pendente",
  },
  REFUNDED: {
    className: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400",
    label: "Reembolsado",
  },
};

export const metodoPagamentoLabel: Record<PaymentMethod, string> = {
  CREDIT_CARD: "Cartao",
  PIX: "PIX",
};
