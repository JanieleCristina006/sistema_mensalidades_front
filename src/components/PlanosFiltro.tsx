import {
  ClearFiltersButton,
} from "./ui/ClearFiltersButton";
import {
  FilterSelect,
  type FilterOption,
} from "./ui/FilterSelect";
import { SearchInput } from "./ui/SearchInput";
import type { StatusPlanoFiltro } from "../types/planos";

type PlanosFiltroProps = {
  busca: string;
  onBuscaChange: (busca: string) => void;
  onLimparFiltros: () => void;
  onStatusPlanoChange: (status: StatusPlanoFiltro) => void;
  statusPlano: StatusPlanoFiltro;
};

const statusOptions: FilterOption<StatusPlanoFiltro>[] = [
  { label: "Todos os planos", value: "todos" },
  { label: "Ativos", value: "ACTIVE" },
  { label: "Inativos", value: "INACTIVE" },
  { label: "Arquivados", value: "ARCHIVED" },
];

export const PlanosFiltro = ({
  busca,
  onBuscaChange,
  onLimparFiltros,
  onStatusPlanoChange,
  statusPlano,
}: PlanosFiltroProps) => {
  const possuiFiltros = busca.trim().length > 0 || statusPlano !== "todos";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <SearchInput
        placeholder="Buscar plano..."
        value={busca}
        onChange={(event) => onBuscaChange(event.target.value)}
      />

      <FilterSelect
        ariaLabel="Filtrar por status do plano"
        value={statusPlano}
        options={statusOptions}
        onChange={onStatusPlanoChange}
      />

      {possuiFiltros && (
        <ClearFiltersButton onClick={onLimparFiltros} />
      )}
    </div>
  );
};
