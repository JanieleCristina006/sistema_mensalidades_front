import {
  Eye,
  Pencil,
  UserCheck,
  UserX,
} from "lucide-react";
import type { CSSProperties } from "react";

import type { ClienteComStatusAssinatura } from "../types/clientes";

import { ActionMenu } from "../../../components/ui/ActionMenu";
import { AvatarInitials } from "../../../components/ui/AvatarInitials";
import { TruncatedText } from "../../../components/ui/TruncatedText";
import { READ_ONLY_VISITOR_MESSAGE } from "../../../utils/guestAccess";


const formatCPF = (cpf: string) =>
  cpf
    .replace(/\D/g, "")
    .replace(
      /(\d{3})(\d{3})(\d{3})(\d{2})/,
      "$1.$2.$3-$4"
    );

const formatPhone = (phone: string) =>
  phone
    .replace(/\D/g, "")
    .replace(
      /(\d{2})(\d{5})(\d{4})/,
      "($1) $2-$3"
    );

/* ---------------- status UI ---------------- */

const getStatusStyle = (
  status: string
): CSSProperties => {
  switch (status) {
    case "ACTIVE":
      return {
        backgroundColor:
          "color-mix(in srgb, var(--color-success) 12%, transparent)",
        color: "var(--color-success)",
      };

    case "INACTIVE":
      return {
        backgroundColor:
          "color-mix(in srgb, var(--color-error) 12%, transparent)",
        color: "var(--color-error)",
      };

    default:
      return {
        backgroundColor:
          "color-mix(in srgb, var(--color-text-secondary) 12%, transparent)",
        color: "var(--color-text-secondary)",
      };
  }
};

const getStatusLabel = (
  status: string
) => {
  switch (status) {
    case "ACTIVE":
      return "Ativo";

    case "INACTIVE":
      return "Inativo";

    default:
      return status;
  }
};

type ClienteTableRowProps = {
  cliente: ClienteComStatusAssinatura;

  isMenuOpen: boolean;
  readOnly?: boolean;

  onEditar: (
    cliente: ClienteComStatusAssinatura
  ) => void;

  onExcluir: (
    cliente: ClienteComStatusAssinatura
  ) => void;

  onToggleMenu: () => void;

  onVisualizar: (
    cliente: ClienteComStatusAssinatura
  ) => void;
};

export const ClienteTableRow = ({
  cliente,
  isMenuOpen,
  onEditar,
  onExcluir,
  onToggleMenu,
  onVisualizar,
  readOnly = false,
}: ClienteTableRowProps) => {
  const clienteAtivo =
    cliente.status === "ACTIVE";

  return (
    <tr className="transition-colors hover:bg-(--color-background)/60">

      {/* CLIENTE */}
      <td className="px-3 py-3 md:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <AvatarInitials
            name={cliente.nome}
          />

          <div className="flex min-w-0 flex-col">
            <TruncatedText className="block truncate font-semibold text-(--color-text-primary)">
              {cliente.nome}
            </TruncatedText>

            <TruncatedText className="block truncate text-xs text-(--color-text-secondary) md:hidden">
              {cliente.email}
            </TruncatedText>
          </div>
        </div>
      </td>

      {/* EMAIL */}
      <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) md:table-cell">
        <TruncatedText className="block truncate">
          {cliente.email}
        </TruncatedText>
      </td>

      {/* CPF */}
      <td className="hidden px-4 py-3 text-sm font-medium text-(--color-text-secondary) xl:table-cell">
        {formatCPF(cliente.cpf)}
      </td>

      {/* TELEFONE */}
      <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) xl:table-cell">
        {formatPhone(
          cliente.telefone
        )}
      </td>

      {/* STATUS */}
      <td className="hidden px-4 py-3 md:table-cell">
        <span
          className="inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold"
          style={getStatusStyle(
            cliente.status
          )}
        >
          {getStatusLabel(
            cliente.status
          )}
        </span>
      </td>

      {/* AÇÕES */}
      <td className="px-2 py-3 text-right md:px-4">
        <ActionMenu
          ariaLabel={`Abrir ações de ${cliente.nome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,

              label: "Visualizar",

              onClick: () =>
                onVisualizar(cliente),
            },

            {
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              icon: Pencil,

              label: "Editar",

              onClick: () =>
                onEditar(cliente),
            },

            {
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              icon: clienteAtivo
                ? UserX
                : UserCheck,

              label: clienteAtivo
                ? "Inativar cliente"
                : "Ativar cliente",

              onClick: () =>
                onExcluir(cliente),

              tone: clienteAtivo
                ? "danger"
                : "success",
            },
          ]}
        />
      </td>
    </tr>
  );
};
