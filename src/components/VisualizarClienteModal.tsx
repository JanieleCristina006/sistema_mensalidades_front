import { CreditCard, Eye, X } from "lucide-react";
import type { ClienteComStatusAssinatura } from "../types/clientes";
import { getStatusAssinaturaStyle } from "../utils/statusAssinatura";

type VisualizarClienteModalProps = {
  cliente: ClienteComStatusAssinatura;
  onClose: () => void;
};

export const VisualizarClienteModal = ({
  cliente,
  onClose,
}: VisualizarClienteModalProps) => {
  const iniciais = cliente.nome
    .split(" ")
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visualizar-cliente-title"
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
                id="visualizar-cliente-title"
                className="text-base font-semibold text-[var(--color-text-primary)]"
              >
                Visualizar cliente
              </h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Dados do cadastro e assinatura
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
          <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-base font-bold text-[var(--color-primary)]">
              {iniciais}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-[var(--color-text-primary)]">
                {cliente.nome}
              </p>
              <p className="truncate text-sm text-[var(--color-text-secondary)]">
                {cliente.email}
              </p>
            </div>
          </div>

          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                CPF
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {cliente.cpf}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                Telefone
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {cliente.telefone}
              </dd>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] p-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
                ID
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                #{cliente.id}
              </dd>
            </div>
          </dl>

          <div className="mt-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">
                Assinaturas
              </h4>
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">
                {cliente.assinaturas.length} plano(s)
              </span>
            </div>

            {cliente.assinaturas.length > 0 ? (
              <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)]">
                {cliente.assinaturas.map((assinatura) => {
                  const statusAssinatura = getStatusAssinaturaStyle(
                    assinatura.status,
                  );

                  return (
                    <div
                      key={assinatura.id}
                      className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                          <CreditCard className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--color-text-primary)]">
                            {assinatura.planoNome}
                          </p>
                          <p className="text-xs text-[var(--color-text-secondary)]">
                            Inicio em {assinatura.dataInicio}
                          </p>
                        </div>
                      </div>

                      <span
                        className="w-fit rounded-full px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: statusAssinatura.background,
                          color: statusAssinatura.color,
                        }}
                      >
                        {statusAssinatura.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-center text-sm text-[var(--color-text-secondary)]">
                Nenhuma assinatura cadastrada para este cliente.
              </div>
            )}
          </div>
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
