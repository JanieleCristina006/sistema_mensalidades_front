import { useEffect, useMemo, useState } from "react";

export const DEFAULT_PAGE_SIZE = 6;

export const usePagination = <T,>(
  items: T[],
  pageSize = DEFAULT_PAGE_SIZE,
) => {
  const [paginaAtual, setPaginaAtual] = useState(1);

  const totalPaginas = Math.max(
    1,
    Math.ceil(items.length / pageSize),
  );

  useEffect(() => {
    setPaginaAtual((pagina) => Math.min(pagina, totalPaginas));
  }, [totalPaginas]);

  const itensPaginados = useMemo(
    () =>
      items.slice(
        (paginaAtual - 1) * pageSize,
        paginaAtual * pageSize,
      ),
    [items, pageSize, paginaAtual],
  );

  const primeiroItem =
    items.length === 0 ? 0 : (paginaAtual - 1) * pageSize + 1;

  const ultimoItem = Math.min(paginaAtual * pageSize, items.length);

  return {
    itensPaginados,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  };
};
