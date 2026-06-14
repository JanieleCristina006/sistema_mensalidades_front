import { useState, type FormEvent } from "react";
import { Check, CheckCircle2, ChevronDown } from "lucide-react";
import { pagamentoSchema } from "../schemas/formSchemas";
import type { PaymentMethod } from "../types/pagamentos";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ConfirmarPagamentoModalProps = {
  clienteNome: string;
  onClose: () => void;
  onConfirmar: (metodo: PaymentMethod, obs: string) => void;
};

export const ConfirmarPagamentoModal = ({
  clienteNome,
  onClose,
  onConfirmar,
}: ConfirmarPagamentoModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [metodo, setMetodo] = useState<PaymentMethod>("PIX");
  const [obs, setObs] = useState("");
  const isFormValid = pagamentoSchema.safeParse({ metodo, obs }).success;

  const confirmarPagamento = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid) return;

    if (!ensureCanMutate()) return;

    onConfirmar(metodo, obs.trim());
  };

  return (
    <ModalShell
      title="Confirmar pagamento"
      titleId="confirmar-pagamento-title"
      description={clienteNome}
      icon={CheckCircle2}
      iconTone="success"
      maxWidth="xl"
      onClose={onClose}
    >
      <form onSubmit={confirmarPagamento}>
        <div className="grid gap-4 p-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Método de pagamento
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <div className="relative">
              <select
                value={metodo}
                disabled={isReadOnlyVisitor}
                onChange={(event) =>
                  setMetodo(event.target.value as PaymentMethod)
                }
                className="h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 pr-9 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
              >
                <option value="PIX">PIX</option>
                <option value="CREDIT_CARD">Cartao de credito</option>
              </select>

              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                aria-hidden="true"
              />
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Observação
            </span>

            <textarea
              rows={3}
              value={obs}
              onChange={(event) => setObs(event.target.value)}
              disabled={isReadOnlyVisitor}
              placeholder="Ex.: pagamento confirmado via comprovante PIX"
              className="resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
            />
          </label>
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel="Confirmar pagamento"
          confirmTone="success"
          disabled={isReadOnlyVisitor || !isFormValid}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
