import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import type { StatusAssinaturaFiltro } from "../types/clientes";

type ClientesFiltroProps = {
  busca: string;
  statusAssinatura: StatusAssinaturaFiltro;
  onBuscaChange: (busca: string) => void;
  onStatusAssinaturaChange: (status: StatusAssinaturaFiltro) => void;
  onLimparFiltros: () => void;
};

export const ClientesFiltro = ({
  busca,
  statusAssinatura,
  onBuscaChange,
  onStatusAssinaturaChange,
  onLimparFiltros,
}: ClientesFiltroProps) => {
  const possuiFiltros = busca.length > 0 || statusAssinatura !== "todos";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative min-w-0 sm:w-72">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-secondary)"
          aria-hidden="true"
        />
        <input
          type="text"
          placeholder="Buscar cliente..."
          value={busca}
          onChange={(event) => onBuscaChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-(--color-border) bg-(--color-background) pl-9 pr-3 text-sm text-(--color-text-primary) outline-none transition-colors placeholder:text-(--color-text-secondary) focus:border-(--color-primary)"
        />
      </div>

      <div className="relative sm:w-56">
        <SlidersHorizontal
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-secondary)"
          aria-hidden="true"
        />
        <select
          value={statusAssinatura}
          onChange={(event) =>
            onStatusAssinaturaChange(
              event.target.value as StatusAssinaturaFiltro,
            )
          }
          className="h-10 w-full appearance-none rounded-lg border border-(--color-border) bg-(--color-surface) pl-9 pr-9 text-sm font-semibold text-[var(--color-text-primary)] shadow-sm outline-none transition-colors hover:border-(--color-primary-soft) focus:border-(--color-primary)"
          aria-label="Filtrar por status da assinatura"
        >
          <option value="todos">Todas as assinaturas</option>
          <option value="ACTIVE">Ativas</option>
          <option value="CANCELLED">Canceladas</option>
          <option value="OVERDUE">Em atraso</option>
          <option value="PENDING">Pendentes</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-secondary)"
          aria-hidden="true"
        />
      </div>

      {possuiFiltros && (
        <button
          type="button"
          onClick={onLimparFiltros}
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
          Limpar
        </button>
      )}
    </div>
  );
};
