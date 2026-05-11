import { useState, type FormEvent } from "react";
import { Check, ChevronDown, FilePlus, X } from "lucide-react";
import type {
  ClienteComStatusAssinatura,
  PlanoAssinatura,
} from "../types/clientes";

type NovaAssinaturaModalProps = {
  cliente: ClienteComStatusAssinatura;
  planos: PlanoAssinatura[];
  onClose: () => void;
  onSalvar: (clienteId: number, planoId: number) => void;
};

export const NovaAssinaturaModal = ({
  cliente,
  planos,
  onClose,
  onSalvar,
}: NovaAssinaturaModalProps) => {
  const [planoId, setPlanoId] = useState(planos[0]?.id ?? 0);

  const salvarAssinatura = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (planoId === 0) {
      return;
    }

    onSalvar(cliente.id, planoId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nova-assinatura-title"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <FilePlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="nova-assinatura-title"
                className="text-base font-semibold text-[var(--color-text-primary)]"
              >
                Nova assinatura
              </h3>
              <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
                {cliente.nome}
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

        <form onSubmit={salvarAssinatura}>
          <div className="p-4">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                Plano
              </span>
              <div className="relative">
                <select
                  required
                  value={planoId}
                  onChange={(event) => setPlanoId(Number(event.target.value))}
                  className="h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 pr-9 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
                >
                  {planos.map((plano) => (
                    <option key={plano.id} value={plano.id}>
                      {plano.id} - {plano.nome}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                  aria-hidden="true"
                />
              </div>
            </label>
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
              type="submit"
              disabled={planoId === 0}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Salvar assinatura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
