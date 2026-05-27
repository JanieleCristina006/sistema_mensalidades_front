import { ReceiptText } from "lucide-react";
import type { Pagamento } from "../types/pagamentos";
import { formatarDataPlano, formatarPrecoPlano } from "../utils/planoFormatters";
import { pagamentoStatusStyle } from "../utils/statusPagamento";
import { ModalShell } from "./ui/ModalShell";
import { StatusBadge } from "./ui/StatusBadge";

type VisualizarPagamentoModalProps = {
  onClose: () => void;
  pagamento: Pagamento;
};

const formatarCpf = (cpf?: string | null) => {
  const numeros = cpf?.replace(/\D/g, "") ?? "";

  if (numeros.length !== 11) {
    return cpf?.trim() || "-";
  }

  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

export const VisualizarPagamentoModal = ({
  onClose,
  pagamento,
}: VisualizarPagamentoModalProps) => {
  const status = pagamentoStatusStyle[pagamento.status];
  const cpfCliente = formatarCpf(pagamento.cpfCliente);
  const dataPagamento = pagamento.data_pagamento
    ? formatarDataPlano(pagamento.data_pagamento)
    : "-";
  const observacao = pagamento.obs?.trim() ? pagamento.obs : "-";

  return (
    <ModalShell
      title="Visualizar pagamento"
      titleId="visualizar-pagamento-title"
      description={`${pagamento.clienteNome} - ${pagamento.planoNome}`}
      icon={ReceiptText}
      onClose={onClose}
    >
      <div className="space-y-4 p-3 sm:p-4">
        <div className="rounded-xl border border-(--color-border) bg-(--color-background) p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold text-(--color-text-primary)">
                {formatarPrecoPlano(String(pagamento.valor))}
              </p>
              <p className="mt-1 break-words text-sm text-(--color-text-secondary)">
                CPF {cpfCliente}
              </p>
              <p className="mt-1 text-sm text-(--color-text-secondary)">
                Ref. {pagamento.referencia || "-"}
              </p>
            </div>

            <StatusBadge label={status.label} style={status.style} />
          </div>
        </div>

        <dl className="rounded-lg border border-(--color-border) p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-(--color-text-secondary)">
            Data do pagamento
          </dt>
          <dd className="mt-1 text-sm font-semibold text-(--color-text-primary)">
            {dataPagamento}
          </dd>
        </dl>

        <dl className="rounded-lg border border-(--color-border) p-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-(--color-text-secondary)">
            Observacao
          </dt>
          <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-(--color-text-primary)">
            {observacao}
          </dd>
        </dl>
      </div>

      <div className="flex justify-end border-t border-(--color-border) p-3 sm:p-4">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] sm:w-auto"
        >
          Fechar
        </button>
      </div>
    </ModalShell>
  );
};
