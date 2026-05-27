import { CalendarClock, CreditCard } from "lucide-react";
import type { Assinatura } from "../types/assinaturas";
import { formatarDataPlano, formatarPrecoPlano } from "../utils/planoFormatters";
import { getStatusAssinaturaStyle } from "../utils/statusAssinatura";
import { ModalShell } from "./ui/ModalShell";
import { StatusBadge } from "./ui/StatusBadge";

type VisualizarAssinaturaModalProps = {
  assinatura: Assinatura;
  onClose: () => void;
};

export const VisualizarAssinaturaModal = ({
  assinatura,
  onClose,
}: VisualizarAssinaturaModalProps) => {
  const status = getStatusAssinaturaStyle(assinatura.status);
  const clienteNome = assinatura.client?.nome ?? "-";
  const planoNome = assinatura.plano?.nome ?? "-";
  const planoPreco = assinatura.plano?.preco ?? 0;

  return (
    <ModalShell
      title="Visualizar assinatura"
      titleId="visualizar-assinatura-title"
      description={`${clienteNome} - ${planoNome}`}
      icon={CreditCard}
      onClose={onClose}
    >
      <div className="space-y-4 p-3 sm:p-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3 sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold text-[var(--color-text-primary)]">
                {clienteNome}
              </p>
              <p className="mt-1 break-words text-sm text-[var(--color-text-secondary)]">
                {planoNome} - {formatarPrecoPlano(String(planoPreco))}
              </p>
            </div>

            <StatusBadge
              label={status.label}
              style={{
                backgroundColor: status.background,
                color: status.color,
              }}
            />
          </div>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2">
          <InfoItem label="ID da assinatura" value={`#${assinatura.id}`} />
          <InfoItem label="ID do cliente" value={`#${assinatura.client_id}`} />
          <InfoItem label="ID do plano" value={`#${assinatura.plano_id}`} />
          <InfoItem label="Inicio" value={formatarDataPlano(assinatura.data_inicio)} />
          <InfoItem
            label="Ultimo pagamento"
            value={
              assinatura.data_ultimo_pagamento
                ? formatarDataPlano(assinatura.data_ultimo_pagamento)
                : "-"
            }
          />
          <InfoItem
            label="Proximo vencimento"
            value={
              assinatura.proximo_vencimento
                ? formatarDataPlano(assinatura.proximo_vencimento)
                : "-"
            }
          />
          <InfoItem label="Criado em" value={formatarDataPlano(assinatura.criado_em)} />
          <InfoItem
            label="Atualizado em"
            value={formatarDataPlano(assinatura.atualizado_em)}
          />
        </dl>
      </div>

      <div className="flex justify-end border-t border-[var(--color-border)] p-3 sm:p-4">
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
  label: string;
  value: string;
};

const InfoItem = ({ label, value }: InfoItemProps) => (
  <div className="min-w-0 rounded-lg border border-[var(--color-border)] p-3">
    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </dt>
    <dd className="mt-1 break-words text-sm font-semibold text-[var(--color-text-primary)]">
      {value}
    </dd>
  </div>
);
