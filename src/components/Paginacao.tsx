type Props = {
  onPageChange?: () => void;
  paginaAtual: number;
  setPaginaAtual: (pagina: number) => void;
  totalPaginas: number;
};

export const Paginacao = ({
  onPageChange,
  paginaAtual,
  setPaginaAtual,
  totalPaginas,
}: Props) => {
  const trocarPagina = (pagina: number) => {
    onPageChange?.();
    setPaginaAtual(pagina);
  };

  return (
    <div className="flex w-full min-w-0 max-w-full items-center justify-between gap-2 overflow-x-auto pb-1 sm:w-auto sm:justify-start">
      <button
        type="button"
        disabled={paginaAtual === 1}
        onClick={() => trocarPagina(paginaAtual - 1)}
        className="h-9 rounded-lg border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm"
      >
        Anterior
      </button>

      <span className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-primary)] sm:hidden">
        {paginaAtual}/{totalPaginas}
      </span>

      <div className="hidden items-center gap-2 sm:flex">
        {Array.from({ length: totalPaginas }, (_, index) => {
          const pagina = index + 1;
          const ativo = pagina === paginaAtual;

          return (
            <button
              key={pagina}
              type="button"
              onClick={() => trocarPagina(pagina)}
              className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                ativo
                  ? "bg-[var(--color-primary)] text-white"
                  : "border border-[var(--color-border)] text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
              }`}
            >
              {pagina}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={paginaAtual === totalPaginas}
        onClick={() => trocarPagina(paginaAtual + 1)}
        className="h-9 rounded-lg border border-[var(--color-border)] px-2.5 text-xs font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-3 sm:text-sm"
      >
        Proxima
      </button>
    </div>
  );
};
