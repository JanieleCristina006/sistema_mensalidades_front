import { Paginacao } from "../Paginacao";

type PaginatedFooterProps = {
  itemLabel: string;
  onPageChange?: () => void;
  paginaAtual: number;
  primeiroItem: number;
  setPaginaAtual: (pagina: number) => void;
  totalItens: number;
  totalPaginas: number;
  ultimoItem: number;
};

export const PaginatedFooter = ({
  itemLabel,
  onPageChange,
  paginaAtual,
  primeiroItem,
  setPaginaAtual,
  totalItens,
  totalPaginas,
  ultimoItem,
}: PaginatedFooterProps) => {
  return (
    <>
      <p className="text-center text-xs text-[var(--color-text-secondary)] sm:text-left sm:text-sm">
        Mostrando {primeiroItem}-{ultimoItem} de {totalItens} {itemLabel}
      </p>

      <Paginacao
        paginaAtual={paginaAtual}
        totalPaginas={totalPaginas}
        setPaginaAtual={setPaginaAtual}
        onPageChange={onPageChange}
      />
    </>
  );
};
