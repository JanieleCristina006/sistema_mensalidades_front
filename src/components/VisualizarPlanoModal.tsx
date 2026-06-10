import type { ReactNode } from "react";
import {
  Eye,
  Image as ImageIcon,
} from "lucide-react";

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
  const statusPlano =
    getStatusPlanoStyle(plano.status);

  return (
    <ModalShell
      title="Visualizar plano"
      titleId="visualizar-plano-title"
      description="Dados do cadastro do plano"
      icon={Eye}
      onClose={onClose}
    >
      <div className="p-3 sm:p-4">
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white">
          {plano.banner ? (
            <img
              src={plano.banner}
              alt={plano.nome}
              className="h-36 w-full object-contain p-3 sm:h-48"
            />
          ) : (
            <div className="flex h-36 items-center justify-center bg-[var(--color-background)] sm:h-48">
              <ImageIcon className="h-10 w-10 text-[var(--color-text-secondary)]" />
            </div>
          )}
        </div>

        <div className="mt-4 grid items-start gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <InfoItem
              label="Plano"
              value={plano.nome}
            />

            <InfoItem
              label="Preço"
              value={formatarPrecoPlano(
                plano.preco,
              )}
            />

            <InfoItem label="Status">
              <StatusBadge
                label={statusPlano.label}
                style={{
                  backgroundColor:
                    statusPlano.background,
                  color: statusPlano.color,
                }}
              />
            </InfoItem>

            <InfoItem
              label="ID"
              value={`#${plano.id}`}
            />
          </dl>

          <InfoItem
            className="lg:min-h-full"
            label="Descrição"
            value={plano.descricao}
          />
        </div>

        <dl className="mt-3 grid items-start gap-3 sm:grid-cols-2">
          <InfoItem
            label="Atualizado em"
            value={formatarDataPlano(
              plano.atualizado_em,
            )}
          />

          <InfoItem
            label="Criado em"
            value={formatarDataPlano(
              plano.criado_em,
            )}
          />
        </dl>
      </div>

      <div className="flex justify-end border-t border-[var(--color-border)] p-3 sm:p-4">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] sm:w-auto"
        >
          Fechar
        </button>
      </div>
    </ModalShell>
  );
};

type InfoItemProps = {
  children?: ReactNode;
  className?: string;
  label: string;
  value?: string;
};

const InfoItem = ({
  children,
  className = "",
  label,
  value,
}: InfoItemProps) => (
  <div
    className={`min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 ${className}`}
  >
    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      {label}
    </dt>

    <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-6 text-[var(--color-text-primary)]">
      {children ?? value ?? "-"}
    </dd>
  </div>
);
