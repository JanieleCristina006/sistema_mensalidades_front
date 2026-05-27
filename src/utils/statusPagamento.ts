import type { CSSProperties } from "react";
import type { PaymentMethod, PaymentStatus } from "../types/pagamentos";

export const pagamentoStatusStyle: Record<
  PaymentStatus,
  { label: string; style: CSSProperties }
> = {
  FAILED: {
    label: "Falhou",
    style: {
      backgroundColor:
        "color-mix(in srgb, var(--color-error) 12%, transparent)",
      color: "var(--color-error)",
    },
  },
  PAID: {
    label: "Pago",
    style: {
      backgroundColor:
        "color-mix(in srgb, var(--color-success) 12%, transparent)",
      color: "var(--color-success)",
    },
  },
  PENDING: {
    label: "Pendente",
    style: {
      backgroundColor:
        "color-mix(in srgb, var(--color-warning) 14%, transparent)",
      color: "var(--color-warning)",
    },
  },
  REFUNDED: {
    label: "Reembolsado",
    style: {
      backgroundColor:
        "color-mix(in srgb, var(--color-text-secondary) 12%, transparent)",
      color: "var(--color-text-secondary)",
    },
  },
};

export const metodoPagamentoLabel: Record<PaymentMethod, string> = {
  CREDIT_CARD: "Cartao",
  PIX: "PIX",
};
