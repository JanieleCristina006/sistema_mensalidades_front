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
        {/* BANNER */}
        <div className="overflow-hidden rounded-2xl border border-[var(--color-border)]">
          {plano.banner ? (
            <img
              src={plano.banner}
              alt={plano.nome}
              className="h-36 w-full object-cover sm:h-52"
            />
          ) : (
            <div className="flex h-36 items-center justify-center bg-[var(--color-background)] sm:h-52">
              <ImageIcon className="h-10 w-10 text-[var(--color-text-secondary)]" />
            </div>
          )}
        </div>

        {/* HEADER */}
        <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:p-4">
          <h2 className="text-lg font-bold capitalize text-[var(--color-text-primary)]">
            {plano.nome}
          </h2>

          <p className="mt-2 break-words text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {plano.descricao}
          </p>
        </div>

        {/* INFO */}
        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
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

        {/* DATAS */}
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <InfoItem
            label="Criado em"
            value={formatarDataPlano(
              plano.criado_em,
            )}
          />

          <InfoItem
            label="Atualizado em"
            value={formatarDataPlano(
              plano.atualizado_em,
            )}
          />
        </dl>
      </div>

      {/* FOOTER */}
      <div className="flex justify-end border-t border-[var(--color-border)] p-3 sm:p-4">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-full items-center justify-center rounded-xl border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] sm:w-auto"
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

const InfoItem = ({
  children,
  label,
  value,
}: InfoItemProps) => (
  <div className="min-w-0 rounded-xl border border-[var(--color-border)] p-3 sm:p-4">
    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      {label}
    </dt>

    <dd className="mt-2 break-words text-sm font-semibold text-[var(--color-text-primary)]">
      {children ?? value}
    </dd>
  </div>
);
