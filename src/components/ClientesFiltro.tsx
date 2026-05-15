import { ClearFiltersButton } from "./ui/ClearFiltersButton";
import { SearchInput } from "./ui/SearchInput";

type ClientesFiltroProps = {
  busca: string;
  status: string;
  onBuscaChange: (busca: string) => void;
  onStatusChange: (status: string) => void;
  onLimparFiltros: () => void;
};

export const ClientesFiltro = ({
  busca,
  status,
  onBuscaChange,
  onStatusChange,
  onLimparFiltros,
}: ClientesFiltroProps) => {
  const possuiFiltros =
    busca.trim().length > 0 || status !== "ALL";

  return (
    <div className="flex w-full flex-col gap-3 lg:w-auto lg:flex-row lg:items-center">

      <SearchInput
        containerClassName="w-full lg:w-80"
        placeholder="Buscar por nome, email ou CPF..."
        value={busca}
        onChange={(event) => onBuscaChange(event.target.value)}
      />

      <select
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="h-10 rounded-lg border border-(--color-border) bg-(--color-surface) px-3 text-sm text-(--color-text-primary)"
      >
        <option value="ALL">Todos</option>
        <option value="ACTIVE">Ativos</option>
        <option value="INACTIVE">Inativos</option>
      </select>

      {possuiFiltros && (
        <ClearFiltersButton onClick={onLimparFiltros}>
          Limpar filtros
        </ClearFiltersButton>
      )}
    </div>
  );
};