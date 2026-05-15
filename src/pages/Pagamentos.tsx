import { useEffect, useMemo, useState } from "react";

import { ConfirmarPagamentoModal } from "../components/ConfirmarPagamentoModal";
import { pagamentosMock } from "../data/pagamentos";
import { ListPanel } from "../components/ui/ListPanel";
import { PagamentoTableRow } from "../components/tables/PagamentoTableRow";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { SearchInput } from "../components/ui/SearchInput";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { VisualizarPagamentoModal } from "../components/VisualizarPagamentoModal";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import type { Pagamento, PaymentMethod } from "../types/pagamentos";

export const Pagamentos = () => {
  const [pagamentos, setPagamentos] = useState(pagamentosMock);
  const [busca, setBusca] = useState("");
  const [pagamentoConfirmando, setPagamentoConfirmando] = useState<Pagamento | null>(null);
  const [pagamentoVisualizando, setPagamentoVisualizando] = useState<Pagamento | null>(null);
  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number>();

  const pagamentosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return pagamentos.filter(
      (pagamento) =>
        pagamento.clienteNome.toLowerCase().includes(termo) ||
        pagamento.planoNome.toLowerCase().includes(termo),
    );
  }, [pagamentos, busca]);

  const {
    itensPaginados: pagamentosPaginados,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(pagamentosFiltrados);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, closeMenu, setPaginaAtual]);

  const abrirConfirmacaoPagamento = (pagamento: Pagamento) => {
    closeMenu();
    setPagamentoConfirmando(pagamento);
  };

  const abrirVisualizacaoPagamento = (pagamento: Pagamento) => {
    closeMenu();
    setPagamentoVisualizando(pagamento);
  };

  const confirmarPagamento = (
    pagamentoId: number,
    metodo: PaymentMethod,
  ) => {
    setPagamentos((pagamentosAtuais) =>
      pagamentosAtuais.map((pagamento) =>
        pagamento.id === pagamentoId
          ? {
              ...pagamento,
              data_pagamento: new Date().toISOString(),
              metodo,
              obs: "Pagamento confirmado pela interface.",
              status: "PAID",
            }
          : pagamento,
      ),
    );

    setPagamentoConfirmando(null);
    closeMenu();
  };

  return (
    <>
      <ListPanel
        ariaLabel="Pagamentos"
        title="Lista de pagamentos"
        description="Gerencie pagamentos e confirmacoes."
        toolbar={
          <SearchInput
            placeholder="Buscar pagamento..."
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
          />
        }
        footer={
          <PaginatedFooter
            itemLabel="pagamentos"
            paginaAtual={paginaAtual}
            primeiroItem={primeiroItem}
            setPaginaAtual={setPaginaAtual}
            totalItens={pagamentosFiltrados.length}
            totalPaginas={totalPaginas}
            ultimoItem={ultimoItem}
            onPageChange={closeMenu}
          />
        }
      >
        <div>
          <table className="w-full table-fixed text-left">
            <thead className="bg-(--color-background) text-xs uppercase tracking-wide text-(--color-text-secondary)">
              <tr>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Plano
                </th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">
                  Referencia
                </th>
                <th className="hidden px-4 py-3 font-semibold xl:table-cell">
                  Metodo
                </th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
              {pagamentosPaginados.map((pagamento) => (
                <PagamentoTableRow
                  key={pagamento.id}
                  pagamento={pagamento}
                  isMenuOpen={openId === pagamento.id}
                  onToggleMenu={() => toggleMenu(pagamento.id)}
                  onConfirmarPagamento={abrirConfirmacaoPagamento}
                  onVisualizar={abrirVisualizacaoPagamento}
                />
              ))}

              {pagamentosFiltrados.length === 0 && (
                <TableEmptyRow
                  colSpan={6}
                  message="Nenhum pagamento encontrado."
                />
              )}
            </tbody>
          </table>
        </div>
      </ListPanel>

      {pagamentoConfirmando && (
        <ConfirmarPagamentoModal
          clienteNome={pagamentoConfirmando.clienteNome}
          onClose={() => setPagamentoConfirmando(null)}
          onConfirmar={(metodo) =>
            confirmarPagamento(pagamentoConfirmando.id, metodo)
          }
        />
      )}

      {pagamentoVisualizando && (
        <VisualizarPagamentoModal
          pagamento={pagamentoVisualizando}
          onClose={() => setPagamentoVisualizando(null)}
        />
      )}
    </>
  );
};
