import {
  FilterSelect,
  type FilterOption,
} from "../../../components/ui/FilterSelect";
import { SearchInput } from "../../../components/ui/SearchInput";

export type ClienteStatusFiltro =
  | "ALL"
  | "ACTIVE"
  | "INACTIVE";

type ClientesFiltroProps = {
  busca: string;
  status: ClienteStatusFiltro;
  onBuscaChange: (busca: string) => void;
  onStatusChange: (status: ClienteStatusFiltro) => void;
};

const statusOptions: FilterOption<ClienteStatusFiltro>[] = [
  { label: "Todos os clientes", value: "ALL" },
  { label: "Ativos", value: "ACTIVE" },
  { label: "Inativos", value: "INACTIVE" },
];

export const ClientesFiltro = ({
  busca,
  status,
  onBuscaChange,
  onStatusChange,
}: ClientesFiltroProps) => {
  return (
    <div className="flex w-full flex-col gap-3 lg:w-auto lg:flex-row lg:items-center">

      <SearchInput
        containerClassName="w-full lg:w-80"
        placeholder="Buscar por nome, email ou CPF..."
        value={busca}
        onChange={(event) => onBuscaChange(event.target.value)}
      />

      <FilterSelect
        ariaLabel="Filtrar clientes por status"
        className="w-full lg:w-48"
        value={status}
        options={statusOptions}
        onChange={onStatusChange}
      />
    </div>
  );
};
