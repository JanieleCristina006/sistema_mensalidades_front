import type { ReactNode } from "react";
import { CalendarClock, CreditCard } from "lucide-react";
import type { Assinatura } from "../types/assinaturas";
import { formatarDataPlano, formatarPrecoPlano } from "../../../utils/planoFormatters";
import { getStatusAssinaturaStyle } from "../utils/statusAssinatura";
import { ModalShell } from "../../../components/ui/ModalShell";
import { StatusBadge } from "../../../components/ui/StatusBadge";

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
  const assinaturaCancelada = assinatura.status === "CANCELLED";
  const proximoVencimento =
    !assinaturaCancelada && assinatura.proximo_vencimento
      ? formatarDataPlano(assinatura.proximo_vencimento)
      : "-";

  return (
    <ModalShell
      title="Visualizar assinatura"
      titleId="visualizar-assinatura-title"
      description={`${clienteNome} - ${planoNome}`}
      icon={CreditCard}
      onClose={onClose}
    >
      <div className="p-3 sm:p-4">
        <dl className="grid gap-3 sm:grid-cols-2">
          <InfoItem label="Cliente" value={clienteNome} />
          <InfoItem label="Plano" value={planoNome} />

          <InfoItem
            label="Último pagamento"
            value={
              assinatura.data_ultimo_pagamento
                ? formatarDataPlano(assinatura.data_ultimo_pagamento)
                : "-"
            }
          />
          <InfoItem
            label="Próximo vencimento"
            value={proximoVencimento}
          />

          <InfoItem label="Status">
            <StatusBadge
              label={status.label}
              style={{
                backgroundColor: status.background,
                color: status.color,
              }}
            />
          </InfoItem>

          <InfoItem
            label="Valor do plano"
            value={formatarPrecoPlano(String(planoPreco))}
          />

          <InfoItem label="ID da assinatura" value={`#${assinatura.id}`} />
          <InfoItem label="ID do cliente" value={`#${assinatura.client_id}`} />
          <InfoItem label="ID do plano" value={`#${assinatura.plano_id}`} />
          <InfoItem label="Início" value={formatarDataPlano(assinatura.data_inicio)} />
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
  children?: ReactNode;
  label: string;
  value?: string;
};

const InfoItem = ({ children, label, value }: InfoItemProps) => (
  <div className="min-w-0 rounded-lg border border-[var(--color-border)] p-3">
    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </dt>
    <dd className="mt-1 break-words text-sm font-semibold text-[var(--color-text-primary)]">
      {children ?? value ?? "-"}
    </dd>
  </div>
);
