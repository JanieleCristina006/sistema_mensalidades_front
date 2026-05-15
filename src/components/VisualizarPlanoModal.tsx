import type { ReactNode } from "react";
import { Eye, Package } from "lucide-react";
import type { Plano } from "../types/planos";
import {
  formatarDataPlano,
  formatarPrecoPlano,
} from "../utils/planoFormatters";
import { getStatusPlanoStyle } from "../utils/statusPlano";
import { ModalShell } from "./ui/ModalShell";
import { StatusBadge } from "./ui/StatusBadge";

type VisualizarPlanoModalProps = {
  onClose: () => void;
  plano: Plano;
};

export const VisualizarPlanoModal = ({
  onClose,
  plano,
}: VisualizarPlanoModalProps) => {
  const statusPlano = getStatusPlanoStyle(plano.status);

  return (
    <ModalShell
      title="Visualizar plano"
      titleId="visualizar-plano-title"
      description="Dados do cadastro do plano"
      icon={Eye}
      onClose={onClose}
    >
      <div className="p-4">
        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <Package className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold capitalize text-[var(--color-text-primary)]">
              {plano.nome}
            </p>
            <p className="truncate text-sm text-[var(--color-text-secondary)]">
              {plano.descricao}
            </p>
          </div>
        </div>

        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <InfoItem label="Preco" value={formatarPrecoPlano(plano.preco)} />
          <InfoItem label="Status">
            <StatusBadge
              label={statusPlano.label}
              style={{
                backgroundColor: statusPlano.background,
                color: statusPlano.color,
              }}
            />
          </InfoItem>
          <InfoItem label="ID" value={`#${plano.id}`} />
        </dl>

        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <InfoItem
            label="Criado em"
            value={formatarDataPlano(plano.criado_em)}
          />
          <InfoItem
            label="Atualizado em"
            value={formatarDataPlano(plano.atualizado_em)}
          />
        </dl>
      </div>

      <div className="flex justify-end border-t border-[var(--color-border)] p-4">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
        >
          Fechar
        </button>
      </div>
    </ModalShell>
  );
};

type InfoItemProps = {
  children?: ReactNode;
  label: string;
  value?: string;
};

const InfoItem = ({ children, label, value }: InfoItemProps) => (
  <div className="rounded-lg border border-[var(--color-border)] p-3">
    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
      {children ?? value}
    </dd>
  </div>
);
