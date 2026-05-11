import type { StatusPlano } from "../types/planos";

type StatusPlanoVisual = StatusPlano | "NULL";

export const statusPlanoStyle: Record<
  StatusPlanoVisual,
  { label: string; background: string; color: string }
> = {
  ACTIVE: {
    label: "Ativo",
    background: "rgb(34 197 94 / 0.12)",
    color: "var(--color-success)",
  },
  INACTIVE: {
    label: "Inativo",
    background: "rgb(107 124 119 / 0.12)",
    color: "var(--color-text-secondary)",
  },
  ARCHIVED: {
    label: "Arquivado",
    background: "rgb(245 158 11 / 0.14)",
    color: "var(--color-warning)",
  },
  NULL: {
    label: "Sem status",
    background: "rgb(107 124 119 / 0.12)",
    color: "var(--color-text-secondary)",
  },
};

export const getStatusPlanoStyle = (status: StatusPlano | null) =>
  statusPlanoStyle[status ?? "NULL"];
