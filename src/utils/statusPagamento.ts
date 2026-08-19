import type { CSSProperties } from "react";
import type { PaymentMethod, PaymentStatus } from "../types/pagamentos";

const paidStatusAliases = new Set([
  "APROVADO",
  "APROVADA",
  "COMPLETE",
  "COMPLETED",
  "CONFIRMADO",
  "CONFIRMADA",
  "CONFIRMED",
  "PAID",
  "PAGO",
  "PAGA",
  "RECEBIDO",
  "RECEBIDA",
  "SUCCESS",
  "SUCCEEDED",
]);

const pendingStatusAliases = new Set([
  "AGUARDANDO",
  "EM_ABERTO",
  "NAO_PAGO",
  "NAO_PAGA",
  "PENDING",
  "PENDENTE",
  "WAITING",
]);

const failedStatusAliases = new Set([
  "ATRASADO",
  "ATRASADA",
  "CANCELADO",
  "CANCELADA",
  "FAILED",
  "FALHA",
  "FALHOU",
  "OVERDUE",
]);

const refundedStatusAliases = new Set([
  "ESTORNADO",
  "ESTORNADA",
  "REFUNDED",
  "REEMBOLSADO",
  "REEMBOLSADA",
]);

const normalizarTokenStatus = (status?: string | null) =>
  String(status ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

export const normalizarStatusPagamento = (
  status?: string | null,
): PaymentStatus => {
  const statusNormalizado = normalizarTokenStatus(status);

  if (
    paidStatusAliases.has(statusNormalizado) ||
    statusNormalizado.includes("CONFIRMAD") ||
    statusNormalizado.includes("CONFIRMED")
  ) {
    return "PAID";
  }

  if (
    refundedStatusAliases.has(statusNormalizado) ||
    statusNormalizado.includes("REFUND") ||
    statusNormalizado.includes("REEMBOLS") ||
    statusNormalizado.includes("ESTORN")
  ) {
    return "REFUNDED";
  }

  if (
    failedStatusAliases.has(statusNormalizado) ||
    statusNormalizado.includes("FAILED") ||
    statusNormalizado.includes("FALH")
  ) {
    return "FAILED";
  }

  if (
    pendingStatusAliases.has(statusNormalizado) ||
    statusNormalizado.includes("PEND") ||
    statusNormalizado.includes("ABERTO") ||
    statusNormalizado.includes("WAITING")
  ) {
    return "PENDING";
  }

  return "PENDING";
};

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
  CREDIT_CARD: "Cartão",
  PIX: "PIX",
};
