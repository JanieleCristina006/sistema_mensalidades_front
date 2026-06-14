import { Ban, Eye } from "lucide-react";
import type { Assinatura } from "../types/assinaturas";

import { formatarDataPlano } from "../../../utils/planoFormatters";
import { getStatusAssinaturaStyle } from "../utils/statusAssinatura";

import { ActionMenu } from "../../../components/ui/ActionMenu";
import { AvatarInitials } from "../../../components/ui/AvatarInitials";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { TruncatedText } from "../../../components/ui/TruncatedText";
import { READ_ONLY_VISITOR_MESSAGE } from "../../../utils/guestAccess";

type AssinaturaTableRowProps = {
  assinatura: Assinatura;
  isMenuOpen: boolean;
  onCancelar: (assinatura: Assinatura) => void;
  readOnly?: boolean;
  onToggleMenu: () => void;
  onVisualizar: (assinatura: Assinatura) => void;
};

export const AssinaturaTableRow = ({
  assinatura,
  isMenuOpen,
  onCancelar,
  onToggleMenu,
  onVisualizar,
  readOnly = false,
}: AssinaturaTableRowProps) => {
  const status = getStatusAssinaturaStyle(assinatura.status);
  const assinaturaCancelada = assinatura.status === "CANCELLED";

  const clienteNome = assinatura.client?.nome ?? "-";
  const planoNome = assinatura.plano?.nome ?? "-";
  const proximoVencimento =
    !assinaturaCancelada && assinatura.proximo_vencimento
      ? formatarDataPlano(assinatura.proximo_vencimento)
      : "-";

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
        {proximoVencimento}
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
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              hidden: assinaturaCancelada,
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
