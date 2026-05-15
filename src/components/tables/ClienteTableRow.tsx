import {
  Eye,
  Pencil,
  UserCheck,
  UserX,
} from "lucide-react";

import type { ClienteComStatusAssinatura } from "../../types/clientes";

import { ActionMenu } from "../ui/ActionMenu";
import { AvatarInitials } from "../ui/AvatarInitials";

/* ---------------- helpers ---------------- */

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

const truncateEmail = (
  email: string
) =>
  email.length > 28
    ? email.slice(0, 28) + "..."
    : email;

/* ---------------- status UI ---------------- */

const getStatusStyle = (
  status: string
) => {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-700";

    case "INACTIVE":
      return "bg-red-100 text-red-700";

    default:
      return "bg-gray-100 text-gray-600";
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
}: ClienteTableRowProps) => {
  const clienteAtivo =
    cliente.status === "ACTIVE";

  return (
    <tr className="transition-colors hover:bg-(--color-background)/60">

      {/* CLIENTE */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <AvatarInitials
            name={cliente.nome}
          />

          <div className="flex flex-col">
            <span className="max-w-45 truncate font-semibold text-(--color-text-primary)">
              {cliente.nome}
            </span>

            <span className="text-xs text-(--color-text-secondary) md:hidden">
              {truncateEmail(
                cliente.email
              )}
            </span>
          </div>
        </div>
      </td>

      {/* EMAIL */}
      <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) md:table-cell">
        <span className="block max-w-55 truncate">
          {cliente.email}
        </span>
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
          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${getStatusStyle(
            cliente.status
          )}`}
        >
          {getStatusLabel(
            cliente.status
          )}
        </span>
      </td>

      {/* AÇÕES */}
      <td className="px-4 py-3 text-right">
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
              icon: Pencil,

              label: "Editar",

              onClick: () =>
                onEditar(cliente),
            },

            {
              icon: clienteAtivo
                ? UserX
                : UserCheck,

              label: clienteAtivo
                ? "Desativar cliente"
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