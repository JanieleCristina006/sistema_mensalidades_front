import type { StatusAssinatura } from "../types/clientes";

type StatusAssinaturaVisual = StatusAssinatura | "SEM_ASSINATURA";

export const statusAssinaturaStyle: Record<
  StatusAssinaturaVisual,
  { label: string; background: string; color: string }
> = {
  ACTIVE: {
    label: "Ativa",
    background: "rgb(34 197 94 / 0.12)",
    color: "var(--color-success)",
  },
  CANCELLED: {
    label: "Cancelada",
    background: "rgb(239 68 68 / 0.12)",
    color: "var(--color-error)",
  },
  OVERDUE: {
    label: "Em atraso",
    background: "rgb(245 158 11 / 0.14)",
    color: "var(--color-warning)",
  },
  PENDING: {
    label: "Pendente",
    background: "rgb(59 130 246 / 0.12)",
    color: "var(--color-info)",
  },
  SEM_ASSINATURA: {
    label: "Sem assinatura",
    background: "rgb(107 124 119 / 0.12)",
    color: "var(--color-text-secondary)",
  },
};

export const getStatusAssinaturaStyle = (
  status: StatusAssinatura | null,
) => statusAssinaturaStyle[status ?? "SEM_ASSINATURA"];
