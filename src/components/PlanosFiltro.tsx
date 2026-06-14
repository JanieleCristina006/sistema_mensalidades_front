import {
  FilterSelect,
  type FilterOption,
} from "./ui/FilterSelect";
import { SearchInput } from "./ui/SearchInput";
import type { StatusPlanoFiltro } from "../types/planos";

type PlanosFiltroProps = {
  busca: string;
  onBuscaChange: (busca: string) => void;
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
  onStatusPlanoChange,
  statusPlano,
}: PlanosFiltroProps) => {
  return (
    <div className="flex w-full min-w-0 flex-col gap-3 xl:w-auto xl:flex-row xl:items-center">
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
    </div>
  );
};
