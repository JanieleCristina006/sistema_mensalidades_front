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
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={paginaAtual === 1}
        onClick={() => trocarPagina(paginaAtual - 1)}
        className="h-9 rounded-lg border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Anterior
      </button>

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

      <button
        type="button"
        disabled={paginaAtual === totalPaginas}
        onClick={() => trocarPagina(paginaAtual + 1)}
        className="h-9 rounded-lg border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Proxima
      </button>
    </div>
  );
};
