import { Eye, Pencil, ShieldCheck, Trash2 } from "lucide-react";
import type { Administrador } from "../../types/administradores";
import { ActionMenu } from "../ui/ActionMenu";

type AdministradorTableRowProps = {
  admin: Administrador;
  isMenuOpen: boolean;
  onCloseMenu: () => void;
  onToggleMenu: () => void;
};

export const AdministradorTableRow = ({
  admin,
  isMenuOpen,
  onCloseMenu,
  onToggleMenu,
}: AdministradorTableRowProps) => {
  return (
    <tr className="transition-colors hover:bg-[var(--color-background)]">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={admin.avatar}
              alt={admin.nome}
              className="h-10 w-10 rounded-full object-cover"
            />

            <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
            </div>
          </div>

          <div className="min-w-0">
            <p className="truncate font-semibold text-[var(--color-text-primary)]">
              {admin.nome}
            </p>

            <p className="text-sm text-[var(--color-text-secondary)] md:hidden">
              {admin.email}
            </p>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] md:table-cell">
        {admin.email}
      </td>

      <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] lg:table-cell">
        {admin.criadoEm}
      </td>

      <td className="px-4 py-3 text-right">
        <ActionMenu
          ariaLabel={`Abrir acoes de ${admin.nome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: onCloseMenu,
            },
            {
              icon: Pencil,
              label: "Editar",
              onClick: onCloseMenu,
            },
            {
              icon: Trash2,
              label: "Excluir",
              onClick: onCloseMenu,
              tone: "danger",
            },
          ]}
        />
      </td>
    </tr>
  );
};
