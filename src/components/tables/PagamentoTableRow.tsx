import { CheckCircle2, Eye } from "lucide-react";
import type { Pagamento } from "../../types/pagamentos";
import {
  metodoPagamentoLabel,
  pagamentoStatusStyle,
} from "../../utils/statusPagamento";
import { formatarPrecoPlano } from "../../utils/planoFormatters";
import { ActionMenu } from "../ui/ActionMenu";
import { AvatarInitials } from "../ui/AvatarInitials";
import { StatusBadge } from "../ui/StatusBadge";
import { TruncatedText } from "../ui/TruncatedText";
import { READ_ONLY_VISITOR_MESSAGE } from "../../utils/guestAccess";

type PagamentoTableRowProps = {
  isMenuOpen: boolean;
  onConfirmarPagamento: (pagamento: Pagamento) => void;
  readOnly?: boolean;
  onToggleMenu: () => void;
  onVisualizar: (pagamento: Pagamento) => void;
  pagamento: Pagamento;
};

const formatarCpf = (cpf?: string | null) => {
  const numeros = cpf?.replace(/\D/g, "") ?? "";

  if (numeros.length !== 11) {
    return cpf?.trim() ?? "";
  }

  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

export const PagamentoTableRow = ({
  isMenuOpen,
  onConfirmarPagamento,
  onToggleMenu,
  onVisualizar,
  pagamento,
  readOnly = false,
}: PagamentoTableRowProps) => {
  const status = pagamentoStatusStyle[pagamento.status];
  const cpfCliente = formatarCpf(pagamento.cpfCliente);

  return (
    <tr className="transition-colors hover:bg-[var(--color-background)]">
      <td className="px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <AvatarInitials name={pagamento.clienteNome} />

          <div className="min-w-0 overflow-hidden">
            <TruncatedText className="block truncate font-semibold text-(--color-text-primary)">
              {pagamento.clienteNome}
            </TruncatedText>

            {cpfCliente && (
              <TruncatedText
                className="mt-0.5 block truncate whitespace-nowrap text-xs font-medium text-(--color-text-secondary)"
                tooltip={`CPF ${cpfCliente}`}
              >
                CPF {cpfCliente}
              </TruncatedText>
            )}

            <span className="mt-0.5 block truncate text-xs font-semibold text-(--color-text-secondary) sm:hidden">
              {formatarPrecoPlano(String(pagamento.valor))}
            </span>
          </div>
        </div>
      </td>

      <td className="hidden whitespace-nowrap px-4 py-3 text-sm font-semibold text-[var(--color-text-primary)] sm:table-cell">
        {formatarPrecoPlano(String(pagamento.valor))}
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] md:table-cell">
        <TruncatedText className="block truncate">
          {pagamento.planoNome}
        </TruncatedText>
      </td>

      <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-[var(--color-text-secondary)] lg:table-cell">
        {pagamento.referencia || "-"}
      </td>

      <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-[var(--color-text-secondary)] xl:table-cell">
        {pagamento.metodo ? metodoPagamentoLabel[pagamento.metodo] : "-"}
      </td>

      <td className="px-3 py-3 sm:px-4">
        <StatusBadge
          label={status.label}
          style={status.style}
        />
      </td>

      <td className="px-2 py-3 text-right sm:px-4">
        <ActionMenu
          ariaLabel={`Abrir ações do pagamento de ${pagamento.clienteNome}`}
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
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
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
