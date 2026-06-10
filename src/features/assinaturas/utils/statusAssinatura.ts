import type { StatusAssinatura } from "../types/assinaturas";

type StatusAssinaturaVisual = StatusAssinatura | "SEM_ASSINATURA";

export const statusAssinaturaStyle: Record<
  StatusAssinaturaVisual,
  { label: string; background: string; color: string }
> = {
  ACTIVE: {
    label: "Ativa",
    background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
    color: "var(--color-success)",
  },
  CANCELLED: {
    label: "Cancelada",
    background: "color-mix(in srgb, var(--color-error) 12%, transparent)",
    color: "var(--color-error)",
  },
  OVERDUE: {
    label: "Em atraso",
    background: "color-mix(in srgb, var(--color-warning) 14%, transparent)",
    color: "var(--color-warning)",
  },
  PENDING: {
    label: "Pendente",
    background: "color-mix(in srgb, var(--color-info) 12%, transparent)",
    color: "var(--color-info)",
  },
  SEM_ASSINATURA: {
    label: "Sem assinatura",
    background:
      "color-mix(in srgb, var(--color-text-secondary) 12%, transparent)",
    color: "var(--color-text-secondary)",
  },
};

export const getStatusAssinaturaStyle = (
  status: StatusAssinatura | null,
) => statusAssinaturaStyle[status ?? "SEM_ASSINATURA"];
