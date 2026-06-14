import { Eye, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import type { Administrador } from "../../types/administradores";
import { ActionMenu } from "../ui/ActionMenu";
import { AvatarInitials } from "../ui/AvatarInitials";
import { TruncatedText } from "../ui/TruncatedText";
import { READ_ONLY_VISITOR_MESSAGE } from "../../utils/guestAccess";

type AdministradorTableRowProps = {
  admin: Administrador;
  isMenuOpen: boolean;
  readOnly?: boolean;
  onEditar: (admin: Administrador) => void;
  onExcluir: (admin: Administrador) => void;
  onToggleMenu: () => void;
  onVisualizar: (admin: Administrador) => void;
};

export const AdministradorTableRow = ({
  admin,
  isMenuOpen,
  onEditar,
  onExcluir,
  onToggleMenu,
  onVisualizar,
  readOnly = false,
}: AdministradorTableRowProps) => {
  return (
    <tr className="transition-colors hover:bg-[var(--color-background)]">
      <td className="px-3 py-3 md:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative">
            {admin.avatar ? (
              <img
                src={admin.avatar}
                alt={admin.nome}
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <AvatarInitials name={admin.nome} />
            )}

            <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            </div>
          </div>

          <div className="min-w-0">
            <TruncatedText className="block truncate font-semibold text-[var(--color-text-primary)]">
              {admin.nome}
            </TruncatedText>

            <TruncatedText className="block truncate text-sm text-[var(--color-text-secondary)] md:hidden">
              {admin.email}
            </TruncatedText>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] md:table-cell">
        <TruncatedText className="block truncate">
          {admin.email}
        </TruncatedText>
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] lg:table-cell">
        {admin.criadoEm}
      </td>

      <td className="px-2 py-3 text-right md:px-4">
        <ActionMenu
          ariaLabel={`Abrir ações de ${admin.nome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: () => onVisualizar(admin),
            },
            {
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              icon: Pencil,
              label: "Editar",
              onClick: () => onEditar(admin),
            },
            {
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              icon: Trash2,
              label: "Excluir",
              onClick: () => onExcluir(admin),
              tone: "danger",
            },
          ]}
        />
      </td>
    </tr>
  );
};
