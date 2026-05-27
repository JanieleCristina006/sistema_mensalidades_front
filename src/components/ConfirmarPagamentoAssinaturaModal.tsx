import { useState, type FormEvent } from "react";
import { Check, CheckCircle2, ChevronDown } from "lucide-react";
import type {
  Assinatura,
  ConfirmacaoPagamentoAssinatura,
} from "../types/assinaturas";
import type { PaymentMethod } from "../types/pagamentos";
import { ensureCanMutate } from "../utils/guestAccess";
import { formatarPrecoPlano } from "../utils/planoFormatters";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ConfirmarPagamentoAssinaturaModalProps = {
  assinatura: Assinatura;
  onClose: () => void;
  onConfirmar: (
    assinaturaId: number,
    dados: ConfirmacaoPagamentoAssinatura,
  ) => void;
};

export const ConfirmarPagamentoAssinaturaModal = ({
  assinatura,
  onClose,
  onConfirmar,
}: ConfirmarPagamentoAssinaturaModalProps) => {
  const [metodo, setMetodo] = useState<PaymentMethod>("PIX");
  const [obs, setObs] = useState("");
  const clienteNome = assinatura.client?.nome ?? "-";
  const planoPreco = assinatura.plano?.preco ?? 0;

  const confirmarPagamento = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ensureCanMutate()) return;

    onConfirmar(assinatura.id, { metodo, obs: obs.trim() });
  };

  return (
    <ModalShell
      title="Confirmar pagamento"
      titleId="confirmar-pagamento-assinatura-title"
      description={`${clienteNome} - ${formatarPrecoPlano(String(planoPreco))}`}
      icon={CheckCircle2}
      iconTone="success"
      maxWidth="xl"
      onClose={onClose}
    >
      <form onSubmit={confirmarPagamento}>
        <div className="grid gap-4 p-4">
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

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Observacao
            </span>
            <textarea
              rows={3}
              value={obs}
              onChange={(event) => setObs(event.target.value)}
              placeholder="Ex.: pagamento confirmado via comprovante PIX"
              className="resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
            />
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
