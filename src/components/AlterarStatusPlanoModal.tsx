import { useState, type FormEvent } from "react";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import type { Plano, StatusPlano } from "../types/planos";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type StatusPlanoForm = StatusPlano | "NULL";

type AlterarStatusPlanoModalProps = {
  onClose: () => void;
  onSalvar: (planoId: number, status: StatusPlano | null) => void;
  plano: Plano;
};

export const AlterarStatusPlanoModal = ({
  onClose,
  onSalvar,
  plano,
}: AlterarStatusPlanoModalProps) => {
  const [status, setStatus] = useState<StatusPlanoForm>(
    plano.status ?? "NULL",
  );

  const salvarStatus = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSalvar(plano.id, status === "NULL" ? null : status);
  };

  return (
    <ModalShell
      title="Alterar status"
      titleId="alterar-status-plano-title"
      description={plano.nome}
      icon={SlidersHorizontal}
      maxWidth="xl"
      onClose={onClose}
    >
      <form onSubmit={salvarStatus}>
        <div className="p-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Status do plano
            </span>

            <div className="relative">
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as StatusPlanoForm)
                }
                className="h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 pr-9 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
              >
                <option value="ACTIVE">Ativo</option>
                <option value="INACTIVE">Inativo</option>
                <option value="ARCHIVED">Arquivado</option>
                <option value="NULL">Sem status</option>
              </select>

              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                aria-hidden="true"
              />
            </div>
          </label>
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel="Salvar status"
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
