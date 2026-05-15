import { Eye, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import type { Plano } from "../../types/planos";
import {
  formatarDataPlano,
  formatarPrecoPlano,
} from "../../utils/planoFormatters";
import { getStatusPlanoStyle } from "../../utils/statusPlano";
import { ActionMenu } from "../ui/ActionMenu";
import { StatusBadge } from "../ui/StatusBadge";

type PlanoTableRowProps = {
  isMenuOpen: boolean;
  onEditar: (plano: Plano) => void;
  onExcluir: (plano: Plano) => void;
  onAlterarStatus: (plano: Plano) => void;
  onToggleMenu: () => void;
  onVisualizar: (plano: Plano) => void;
  plano: Plano;
};

export const PlanoTableRow = ({
  isMenuOpen,
  onEditar,
  onExcluir,
  onAlterarStatus,
  onToggleMenu,
  onVisualizar,
  plano,
}: PlanoTableRowProps) => {
  const statusPlano = getStatusPlanoStyle(plano.status);

  return (
    <tr className="transition-colors hover:bg-(--color-background)">
      <td className="px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--color-primary-soft)]">
            <img
              src={plano.banner}
              alt={plano.nome}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0">
            <span className="block truncate font-semibold capitalize text-(--color-text-primary)">
              {plano.nome}
            </span>
            <span className="mt-0.5 block truncate text-xs font-semibold text-(--color-text-secondary) xl:hidden">
              {formatarPrecoPlano(plano.preco)}
            </span>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) md:table-cell">
        <span className="block truncate">{plano.descricao}</span>
      </td>

      <td className="hidden px-4 py-3 text-sm font-semibold text-(--color-text-primary) xl:table-cell">
        {formatarPrecoPlano(plano.preco)}
      </td>

      <td className="px-4 py-3">
        <StatusBadge
          label={statusPlano.label}
          style={{
            backgroundColor: statusPlano.background,
            color: statusPlano.color,
          }}
        />
      </td>

      <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-(--color-text-secondary) xl:table-cell">
        <span className="block truncate whitespace-nowrap">
          {formatarDataPlano(plano.atualizado_em)}
        </span>
      </td>

      <td className="px-4 py-3 text-right">
        <ActionMenu
          ariaLabel={`Abrir acoes de ${plano.nome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: () => onVisualizar(plano),
            },
            {
              icon: Pencil,
              label: "Editar",
              onClick: () => onEditar(plano),
            },
            {
              icon: SlidersHorizontal,
              label: "Alterar status",
              onClick: () => onAlterarStatus(plano),
            },
            {
              icon: Trash2,
              label: "Excluir",
              onClick: () => onExcluir(plano),
              tone: "danger",
            },
          ]}
        />
      </td>
    </tr>
  );
};
