import { useState, type FormEvent } from "react";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";

import type { Plano, StatusPlano } from "../types/planos";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type StatusPlanoForm = StatusPlano | "NULL";

type AlterarStatusPlanoModalProps = {
  onClose: () => void;
  onSalvar: (planoId: number, status: StatusPlano | null) => Promise<void> | void;
  plano: Plano;
};

export const AlterarStatusPlanoModal = ({
  onClose,
  onSalvar,
  plano,
}: AlterarStatusPlanoModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [status, setStatus] = useState<StatusPlanoForm>(
    plano.status ?? "NULL",
  );

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ensureCanMutate()) return;

    try {
      setLoading(true);

      await onSalvar(
        plano.id,
        status === "NULL" ? null : status,
      );

      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Alterar status do plano"
      titleId="alterar-status-plano-title"
      description={plano.nome}
      icon={SlidersHorizontal}
      maxWidth="xl"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="p-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Status do plano
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <div className="relative">
              <select
                value={status}
                disabled={loading || isReadOnlyVisitor}
                onChange={(e) =>
                  setStatus(e.target.value as StatusPlanoForm)
                }
                className="h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 pr-9 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
              >
                <option value="ACTIVE">Ativo</option>
                <option value="INACTIVE">Inativo</option>
                <option value="ARCHIVED">Arquivado</option>
              </select>

              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
              />
            </div>
          </label>
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel={loading ? "Salvando..." : "Salvar status"}
          disabled={loading || isReadOnlyVisitor}
          loading={loading}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
