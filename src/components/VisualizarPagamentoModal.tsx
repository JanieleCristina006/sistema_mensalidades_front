import { ReceiptText } from "lucide-react";
import type { Pagamento } from "../types/pagamentos";
import { formatarDataPlano, formatarPrecoPlano } from "../utils/planoFormatters";
import {
  metodoPagamentoLabel,
  pagamentoStatusStyle,
} from "../utils/statusPagamento";
import { ModalShell } from "./ui/ModalShell";
import { StatusBadge } from "./ui/StatusBadge";

type VisualizarPagamentoModalProps = {
  onClose: () => void;
  pagamento: Pagamento;
};

export const VisualizarPagamentoModal = ({
  onClose,
  pagamento,
}: VisualizarPagamentoModalProps) => {
  const status = pagamentoStatusStyle[pagamento.status];

  return (
    <ModalShell
      title="Visualizar pagamento"
      titleId="visualizar-pagamento-title"
      description={`${pagamento.clienteNome} - ${pagamento.planoNome}`}
      icon={ReceiptText}
      onClose={onClose}
    >
      <div className="space-y-4 p-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-[var(--color-text-primary)]">
                {formatarPrecoPlano(String(pagamento.valor))}
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Ref. {String(pagamento.referenciaMes).padStart(2, "0")}/
                {pagamento.referenciaAno}
              </p>
            </div>

            <StatusBadge label={status.label} className={status.className} />
          </div>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2">
          <InfoItem label="ID do pagamento" value={`#${pagamento.id}`} />
          <InfoItem label="ID da assinatura" value={`#${pagamento.assinatura_id}`} />
          <InfoItem
            label="Metodo"
            value={pagamento.metodo ? metodoPagamentoLabel[pagamento.metodo] : "-"}
          />
          <InfoItem
            label="Data do pagamento"
            value={
              pagamento.data_pagamento
                ? formatarDataPlano(pagamento.data_pagamento)
                : "-"
            }
          />
          <InfoItem label="Criado em" value={formatarDataPlano(pagamento.criado_em)} />
          <InfoItem label="Observacao" value={pagamento.obs || "-"} />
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
    </ModalShell>
  );
};

type InfoItemProps = {
  label: string;
  value: string;
};

const InfoItem = ({ label, value }: InfoItemProps) => (
  <div className="rounded-lg border border-[var(--color-border)] p-3">
    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      {label}
    </dt>
    <dd className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
      {value}
    </dd>
  </div>
);
