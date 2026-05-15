import { CheckCircle2, Eye } from "lucide-react";
import type { Pagamento } from "../../types/pagamentos";
import {
  metodoPagamentoLabel,
  pagamentoStatusStyle,
} from "../../utils/statusPagamento";
import { ActionMenu } from "../ui/ActionMenu";
import { AvatarInitials } from "../ui/AvatarInitials";
import { StatusBadge } from "../ui/StatusBadge";

type PagamentoTableRowProps = {
  isMenuOpen: boolean;
  onConfirmarPagamento: (pagamento: Pagamento) => void;
  onToggleMenu: () => void;
  onVisualizar: (pagamento: Pagamento) => void;
  pagamento: Pagamento;
};

export const PagamentoTableRow = ({
  isMenuOpen,
  onConfirmarPagamento,
  onToggleMenu,
  onVisualizar,
  pagamento,
}: PagamentoTableRowProps) => {
  const status = pagamentoStatusStyle[pagamento.status];

  return (
    <tr className="transition-colors hover:bg-[var(--color-background)]">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <AvatarInitials name={pagamento.clienteNome} />

          <div className="min-w-0">
            <p className="truncate font-semibold text-(--color-text-primary)">
              {pagamento.clienteNome}
            </p>

            <p className="text-sm text-(--color-text-secondary)">
              R$ {pagamento.valor.toFixed(2)}
            </p>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] md:table-cell">
        {pagamento.planoNome}
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] lg:table-cell">
        {String(pagamento.referenciaMes).padStart(2, "0")}/
        {pagamento.referenciaAno}
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] xl:table-cell">
        {pagamento.metodo ? metodoPagamentoLabel[pagamento.metodo] : "-"}
      </td>

      <td className="px-4 py-3">
        <StatusBadge
          label={status.label}
          className={status.className}
        />
      </td>

      <td className="px-4 py-3 text-right">
        <ActionMenu
          ariaLabel={`Abrir acoes do pagamento de ${pagamento.clienteNome}`}
          isOpen={isMenuOpen}
          menuClassName="w-56"
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: () => onVisualizar(pagamento),
            },
            {
              hidden: pagamento.status !== "PENDING",
              icon: CheckCircle2,
              label: "Confirmar pagamento",
              onClick: () => onConfirmarPagamento(pagamento),
              tone: "success",
            },
          ]}
        />
      </td>
    </tr>
  );
};
