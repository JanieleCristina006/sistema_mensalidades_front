import { AlertTriangle, Trash2, X } from "lucide-react";
import type { ClienteComStatusAssinatura } from "../types/clientes";

type ExcluirClienteModalProps = {
  cliente: ClienteComStatusAssinatura;
  onClose: () => void;
  onConfirmar: (clienteId: number) => void;
};

export const ExcluirClienteModal = ({
  cliente,
  onClose,
  onConfirmar,
}: ExcluirClienteModalProps) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="excluir-cliente-title"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EF4444]/10 text-[var(--color-error)]">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="excluir-cliente-title"
                className="text-base font-semibold text-[var(--color-text-primary)]"
              >
                Excluir cliente
              </h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Confirme a remocao do cadastro.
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
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
            <p className="font-semibold text-[var(--color-text-primary)]">
              {cliente.nome}
            </p>
            <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
              {cliente.email}
            </p>
          </div>

          <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
            Esta acao remove o cliente da tabela local. Assinaturas vinculadas
            devem ser tratadas no backend quando a integracao estiver ativa.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirmar(cliente.id)}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-error)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#DC2626]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
};
