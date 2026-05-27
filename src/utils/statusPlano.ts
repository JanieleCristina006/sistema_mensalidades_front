import type { StatusPlano } from "../types/planos";

type StatusPlanoVisual = StatusPlano | "NULL";

export const statusPlanoStyle: Record<
  StatusPlanoVisual,
  { label: string; background: string; color: string }
> = {
  ACTIVE: {
    label: "Ativo",
    background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
    color: "var(--color-success)",
  },
  INACTIVE: {
    label: "Inativo",
    background:
      "color-mix(in srgb, var(--color-text-secondary) 12%, transparent)",
    color: "var(--color-text-secondary)",
  },
  ARCHIVED: {
    label: "Arquivado",
    background: "color-mix(in srgb, var(--color-warning) 14%, transparent)",
    color: "var(--color-warning)",
  },
  NULL: {
    label: "Sem status",
    background:
      "color-mix(in srgb, var(--color-text-secondary) 12%, transparent)",
    color: "var(--color-text-secondary)",
  },
};

export const getStatusPlanoStyle = (status: StatusPlano | null) =>
  statusPlanoStyle[status ?? "NULL"];
