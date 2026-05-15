import { Ban, CheckCircle2, Eye } from "lucide-react";
import type { Assinatura } from "../../types/assinaturas";
import { formatarDataPlano } from "../../utils/planoFormatters";
import { getStatusAssinaturaStyle } from "../../utils/statusAssinatura";
import { ActionMenu } from "../ui/ActionMenu";
import { AvatarInitials } from "../ui/AvatarInitials";
import { StatusBadge } from "../ui/StatusBadge";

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
  const estaCancelada = assinatura.status === "CANCELLED";

  return (
    <tr className="transition-colors hover:bg-[var(--color-background)]">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <AvatarInitials name={assinatura.clienteNome} />

          <span className="font-semibold text-[var(--color-text-primary)]">
            {assinatura.clienteNome}
          </span>
        </div>
      </td>

      <td className="px-4 py-3 text-sm text-[var(--color-text-secondary)]">
        {assinatura.planoNome}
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

      <td className="px-4 py-3">
        <StatusBadge
          label={status.label}
          style={{
            backgroundColor: status.background,
            color: status.color,
          }}
        />
      </td>

      <td className="px-4 py-3 text-right">
        <ActionMenu
          ariaLabel={`Abrir acoes da assinatura de ${assinatura.clienteNome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: () => onVisualizar(assinatura),
            },
            
            
          ]}
        />
      </td>
    </tr>
  );
};
