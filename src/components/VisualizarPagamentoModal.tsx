import type { ReactNode } from "react";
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
  const metodo = pagamento.metodo
    ? metodoPagamentoLabel[pagamento.metodo]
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
      <div className="p-3 sm:p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <InfoItem label="Cliente" value={pagamento.clienteNome} />

          <InfoItem
            label="Valor"
            value={formatarPrecoPlano(String(pagamento.valor))}
          />

          <InfoItem label="Plano" value={pagamento.planoNome} />

          <InfoItem
            label="Referência"
            value={pagamento.referencia || "-"}
          />

          <InfoItem label="Método" value={metodo} />

          <InfoItem label="Status">
            <StatusBadge label={status.label} style={status.style} />
          </InfoItem>

          <InfoItem label="CPF" value={cpfCliente} />

          <InfoItem label="Data do pagamento" value={dataPagamento} />

          <InfoItem
            className="sm:col-span-2"
            label="Observação"
            value={observacao}
          />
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

type InfoItemProps = {
  children?: ReactNode;
  className?: string;
  label: string;
  value?: string;
};

const InfoItem = ({
  children,
  className = "",
  label,
  value,
}: InfoItemProps) => (
  <div
    className={`min-w-0 rounded-lg border border-(--color-border) p-3 ${className}`}
  >
    <dt className="text-xs font-semibold uppercase tracking-wide text-(--color-text-secondary)">
      {label}
    </dt>

    <dd className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold text-(--color-text-primary)">
      {children ?? value ?? "-"}
    </dd>
  </div>
);
