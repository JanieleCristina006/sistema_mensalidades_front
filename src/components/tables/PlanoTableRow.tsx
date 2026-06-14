import { Eye, Pencil, SlidersHorizontal } from "lucide-react";
import type { Plano } from "../../types/planos";
import {
  formatarDataPlano,
  formatarPrecoPlano,
} from "../../utils/planoFormatters";
import { getStatusPlanoStyle } from "../../utils/statusPlano";
import { ActionMenu } from "../ui/ActionMenu";
import { StatusBadge } from "../ui/StatusBadge";
import { TruncatedText } from "../ui/TruncatedText";
import { READ_ONLY_VISITOR_MESSAGE } from "../../utils/guestAccess";

type PlanoTableRowProps = {
  isMenuOpen: boolean;
  onEditar: (plano: Plano) => void;
  onExcluir: (plano: Plano) => void;
  onAlterarStatus: (plano: Plano) => void;
  onToggleMenu: () => void;
  onVisualizar: (plano: Plano) => void;
  plano: Plano;
  readOnly?: boolean;
};

export const PlanoTableRow = ({
  isMenuOpen,
  onEditar,
  onAlterarStatus,
  onToggleMenu,
  onVisualizar,
  plano,
  readOnly = false,
}: PlanoTableRowProps) => {
  const statusPlano = getStatusPlanoStyle(plano.status);

  return (
    <tr className="transition-colors hover:bg-(--color-background)">
      <td className="px-3 py-3 md:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] sm:h-12 sm:w-20">
            <img
              src={plano.banner}
              alt={plano.nome}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="min-w-0">
            <TruncatedText className="block truncate font-semibold capitalize text-(--color-text-primary)">
              {plano.nome}
            </TruncatedText>
            <TruncatedText className="mt-0.5 block truncate text-xs font-semibold text-(--color-text-secondary) xl:hidden">
              {formatarPrecoPlano(plano.preco)}
            </TruncatedText>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) md:table-cell">
        <TruncatedText className="block truncate">
          {plano.descricao}
        </TruncatedText>
      </td>

      <td className="hidden px-4 py-3 text-sm font-semibold text-(--color-text-primary) xl:table-cell">
        {formatarPrecoPlano(plano.preco)}
      </td>

      <td className="px-3 py-3 md:px-4">
        <StatusBadge
          label={statusPlano.label}
          style={{
            backgroundColor: statusPlano.background,
            color: statusPlano.color,
          }}
        />
      </td>

      <td className="hidden whitespace-nowrap px-4 py-3 text-sm text-(--color-text-secondary) xl:table-cell">
        <TruncatedText className="block truncate whitespace-nowrap">
          {formatarDataPlano(plano.atualizado_em)}
        </TruncatedText>
      </td>

      <td className="px-2 py-3 text-right md:px-4">
        <ActionMenu
          ariaLabel={`Abrir ações de ${plano.nome}`}
          isOpen={isMenuOpen}
          onToggle={onToggleMenu}
          items={[
            {
              icon: Eye,
              label: "Visualizar",
              onClick: () => onVisualizar(plano),
            },
            {
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              icon: Pencil,
              label: "Editar",
              onClick: () => onEditar(plano),
            },
            {
              disabled: readOnly,
              disabledReason: READ_ONLY_VISITOR_MESSAGE,
              icon: SlidersHorizontal,
              label: "Alterar status",
              onClick: () => onAlterarStatus(plano),
            },
    
          ]}
        />
      </td>
    </tr>
  );
};
