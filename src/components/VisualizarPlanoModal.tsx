import { Eye, Package, X } from "lucide-react";
import type { Plano } from "../types/planos";
import { formatarDataPlano, formatarPrecoPlano } from "../utils/planoFormatters";
import { getStatusPlanoStyle } from "../utils/statusPlano";

type VisualizarPlanoModalProps = {
  plano: Plano;
  onClose: () => void;
};

export const VisualizarPlanoModal = ({
  plano,
  onClose,
}: VisualizarPlanoModalProps) => {
  const statusPlano = getStatusPlanoStyle(plano.status);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visualizar-plano-title"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="visualizar-plano-title"
                className="text-base font-semibold text-[var(--color-text-primary)]"
              >
                Visualizar plano
              </h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Dados do cadastro do plano
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar modal"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4">
          <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]">
            <img
              src={plano.banner}
              alt={`Banner do plano ${plano.nome}`}
              className="h-48 w-full object-cover"
            />
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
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
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Preco
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {formatarPrecoPlano(plano.preco)}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Status
              </dt>
              <dd className="mt-1">
                <span
                  className="rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: statusPlano.background,
                    color: statusPlano.color,
                  }}
                >
                  {statusPlano.label}
                </span>
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                ID
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                #{plano.id}
              </dd>
            </div>
          </dl>

          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Criado em
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {formatarDataPlano(plano.criado_em)}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Atualizado em
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {formatarDataPlano(plano.atualizado_em)}
              </dd>
            </div>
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
      </div>
    </div>
  );
};
