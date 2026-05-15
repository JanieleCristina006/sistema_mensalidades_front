import { useState, type FormEvent } from "react";
import { Check, CheckCircle2, ChevronDown } from "lucide-react";
import type { PaymentMethod } from "../types/pagamentos";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ConfirmarPagamentoModalProps = {
  clienteNome: string;
  onClose: () => void;
  onConfirmar: (metodo: PaymentMethod) => void;
};

export const ConfirmarPagamentoModal = ({
  clienteNome,
  onClose,
  onConfirmar,
}: ConfirmarPagamentoModalProps) => {
  const [metodo, setMetodo] = useState<PaymentMethod>("PIX");

  const confirmarPagamento = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onConfirmar(metodo);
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
        <div className="p-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Metodo de pagamento
            </span>

            <div className="relative">
              <select
                value={metodo}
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
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel="Confirmar pagamento"
          confirmTone="success"
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
