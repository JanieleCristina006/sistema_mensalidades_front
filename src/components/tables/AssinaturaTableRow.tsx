import { Ban, CheckCircle2, Eye } from "lucide-react";
import type { Assinatura } from "../../types/assinaturas";

import { formatarDataPlano } from "../../utils/planoFormatters";
import { getStatusAssinaturaStyle } from "../../utils/statusAssinatura";

import { ActionMenu } from "../ui/ActionMenu";
import { AvatarInitials } from "../ui/AvatarInitials";
import { StatusBadge } from "../ui/StatusBadge";
import { TruncatedText } from "../ui/TruncatedText";

type AssinaturaTableRowProps = {
  assinatura: Assinatura;
  isMenuOpen: boolean;
  onCancelar: (assinatura: Assinatura) => void;
  onConfirmarPagamento: (assinatura: Assinatura) => void;
  onToggleMenu: () => void;
  onVisualizar: (assinatura: Assinatura) => void;
};

export const AssinaturaTableRow = ({
  assinatura,
  isMenuOpen,
  onCancelar,
  onConfirmarPagamento,
  onToggleMenu,
  onVisualizar,
}: AssinaturaTableRowProps) => {
  const status = getStatusAssinaturaStyle(assinatura.status);

  const clienteNome = assinatura.client?.nome ?? "-";
  const planoNome = assinatura.plano?.nome ?? "-";

  return (
    <tr className="transition-colors hover:bg-[var(--color-background)]">
      <td className="px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <AvatarInitials name={clienteNome} />

          <div className="min-w-0">
            <TruncatedText className="block truncate font-semibold text-[var(--color-text-primary)]">
              {clienteNome}
            </TruncatedText>
            <TruncatedText className="mt-0.5 block truncate text-xs text-[var(--color-text-secondary)] sm:hidden">
              {planoNome}
            </TruncatedText>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] sm:table-cell">
        <TruncatedText className="block truncate">
          {planoNome}
        </TruncatedText>
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] md:table-cell">
        {assinatura.data_ultimo_pagamento
          ? formatarDataPlano(assinatura.data_ultimo_pagamento)
          : "-"}
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] lg:table-cell">
        {assinatura.proximo_vencimento
          ? formatarDataPlano(assinatura.proximo_vencimento)
          : "-"}
      </td>

      <td className="px-3 py-3 sm:px-4">
        <StatusBadge
          label={status.label}
          style={{
            backgroundColor: status.background,
            color: status.color,
          }}
        />
      </td>

      {/* AÇÕES */}
      <td className="px-2 py-3 text-right sm:px-4">
        <ActionMenu
          ariaLabel={`Abrir ações da assinatura de ${clienteNome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: () => onVisualizar(assinatura),
            },
            {
              hidden: assinatura.status === "CANCELLED",
              icon: CheckCircle2,
              label: "Confirmar pagamento",
              onClick: () => onConfirmarPagamento(assinatura),
              tone: "success",
            },
            {
              hidden: assinatura.status === "CANCELLED",
              icon: Ban,
              label: "Cancelar",
              onClick: () => onCancelar(assinatura),
              tone: "danger",
            },
          ]}
        />
      </td>
    </tr>
  );
};
