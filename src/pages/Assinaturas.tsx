import { useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";

import {
  assinaturasMock,
  clientesAssinaturaMock,
  planosAssinaturaMock,
} from "../data/assinaturas";
import { AssinaturaTableRow } from "../components/tables/AssinaturaTableRow";
import { CancelarAssinaturaModal } from "../components/CancelarAssinaturaModal";
import { ConfirmarPagamentoAssinaturaModal } from "../components/ConfirmarPagamentoAssinaturaModal";
import { ListPanel } from "../components/ui/ListPanel";
import { NovaAssinaturaModal } from "../components/NovaAssinaturaModal";
import { OutlineButton } from "../components/ui/OutlineButton";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { SearchInput } from "../components/ui/SearchInput";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { VerificarAssinaturasVencidasModal } from "../components/VerificarAssinaturasVencidasModal";
import { VisualizarAssinaturaModal } from "../components/VisualizarAssinaturaModal";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import type {
  Assinatura,
  ConfirmacaoPagamentoAssinatura,
} from "../types/assinaturas";

const diasEmMs = 24 * 60 * 60 * 1000;

const adicionarDias = (data: Date, dias: number) =>
  new Date(data.getTime() + dias * diasEmMs).toISOString();

export const Assinaturas = () => {
  const [assinaturas, setAssinaturas] = useState(assinaturasMock);
  const [busca, setBusca] = useState("");
  const [modalNovaAssinatura, setModalNovaAssinatura] = useState(false);
  const [modalVerificarVencidas, setModalVerificarVencidas] =
    useState(false);
  const [assinaturaVisualizando, setAssinaturaVisualizando] =
    useState<Assinatura | null>(null);
  const [assinaturaCancelando, setAssinaturaCancelando] =
    useState<Assinatura | null>(null);
  const [assinaturaConfirmandoPagamento, setAssinaturaConfirmandoPagamento] =
    useState<Assinatura | null>(null);
  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number>();

  const assinaturasFiltradas = useMemo(() => {
    const termo = busca.toLowerCase();

    return assinaturas.filter(
      (assinatura) =>
        assinatura.clienteNome.toLowerCase().includes(termo) ||
        assinatura.planoNome.toLowerCase().includes(termo) ||
        String(assinatura.id).includes(busca),
    );
  }, [assinaturas, busca]);

  const {
    itensPaginados: assinaturasPaginadas,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(assinaturasFiltradas);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, closeMenu, setPaginaAtual]);

  const abrirNovaAssinatura = () => {
    closeMenu();
    setModalNovaAssinatura(true);
  };

  const abrirVisualizacao = (assinatura: Assinatura) => {
    closeMenu();
    setAssinaturaVisualizando(assinatura);
  };

  const abrirCancelamento = (assinatura: Assinatura) => {
    closeMenu();
    setAssinaturaCancelando(assinatura);
  };

  const abrirConfirmacaoPagamento = (assinatura: Assinatura) => {
    closeMenu();
    setAssinaturaConfirmandoPagamento(assinatura);
  };

  const adicionarAssinatura = (clienteId: number, planoId: number) => {
    const cliente = clientesAssinaturaMock.find(
      (clienteAtual) => clienteAtual.id === clienteId,
    );
    const plano = planosAssinaturaMock.find(
      (planoAtual) => planoAtual.id === planoId,
    );

    if (!cliente || !plano) {
      return;
    }

    setAssinaturas((assinaturasAtuais) => {
      const agora = new Date();
      const proximoId =
        Math.max(
          0,
          ...assinaturasAtuais.map((assinatura) => assinatura.id),
        ) + 1;

      return [
        {
          atualizado_em: agora.toISOString(),
          cliente_id: cliente.id,
          clienteNome: cliente.nome,
          criado_em: agora.toISOString(),
          data_inicio: agora.toISOString(),
          data_ultimo_pagamento: null,
          id: proximoId,
          plano_id: plano.id,
          planoNome: plano.nome,
          planoPreco: plano.id === 3 ? 399.9 : plano.id === 2 ? 129.9 : 49.9,
          proximo_vencimento: adicionarDias(agora, 30),
          status: "PENDING",
        },
        ...assinaturasAtuais,
      ];
    });

    setModalNovaAssinatura(false);
    setPaginaAtual(1);
  };

  const confirmarPagamento = (
    assinaturaId: number,
    _dados: ConfirmacaoPagamentoAssinatura,
  ) => {
    const agora = new Date();

    setAssinaturas((assinaturasAtuais) =>
      assinaturasAtuais.map((assinatura) =>
        assinatura.id === assinaturaId
          ? {
              ...assinatura,
              atualizado_em: agora.toISOString(),
              data_ultimo_pagamento: agora.toISOString(),
              proximo_vencimento: adicionarDias(agora, 30),
              status: "ACTIVE",
            }
          : assinatura,
      ),
    );

    setAssinaturaConfirmandoPagamento(null);
  };

  const cancelarAssinatura = (assinaturaId: number) => {
    setAssinaturas((assinaturasAtuais) =>
      assinaturasAtuais.map((assinatura) =>
        assinatura.id === assinaturaId
          ? {
              ...assinatura,
              atualizado_em: new Date().toISOString(),
              proximo_vencimento: null,
              status: "CANCELLED",
            }
          : assinatura,
      ),
    );

    setAssinaturaCancelando(null);
  };

  const verificarVencidas = () => {
    const agora = new Date();

    setAssinaturas((assinaturasAtuais) =>
      assinaturasAtuais.map((assinatura) => {
        const vencimento = assinatura.proximo_vencimento
          ? new Date(assinatura.proximo_vencimento)
          : null;

        if (
          assinatura.status === "CANCELLED" ||
          !vencimento ||
          vencimento >= agora
        ) {
          return assinatura;
        }

        return {
          ...assinatura,
          atualizado_em: agora.toISOString(),
          status: "OVERDUE",
        };
      }),
    );

    setModalVerificarVencidas(false);
  };

  return (
    <>
      <ListPanel
        ariaLabel="Assinaturas"
        title="Lista de assinaturas"
        description="Gerencie assinaturas, pagamentos e vencimentos."
        toolbar={
          <>
            <SearchInput
              placeholder="Buscar assinatura..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />

            <OutlineButton
              icon={RefreshCw}
              onClick={() => setModalVerificarVencidas(true)}
            >
              Verificar vencidas
            </OutlineButton>

            <PrimaryButton icon={Plus} onClick={abrirNovaAssinatura}>
              Nova assinatura
            </PrimaryButton>
          </>
        }
        footer={
          <PaginatedFooter
            itemLabel="assinaturas"
            paginaAtual={paginaAtual}
            primeiroItem={primeiroItem}
            setPaginaAtual={setPaginaAtual}
            totalItens={assinaturasFiltradas.length}
            totalPaginas={totalPaginas}
            ultimoItem={ultimoItem}
            onPageChange={closeMenu}
          />
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-215 text-left">
            <thead className="bg-(--color-background) text-xs uppercase tracking-wide text-(--color-text-secondary)">
              <tr>
                <th className="px-4 py-3 font-semibold">Cliente</th>
                <th className="px-4 py-3 font-semibold">Plano</th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Ultimo pagamento
                </th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">
                  Proximo vencimento
                </th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
              {assinaturasPaginadas.map((assinatura) => (
                <AssinaturaTableRow
                  key={assinatura.id}
                  assinatura={assinatura}
                  isMenuOpen={openId === assinatura.id}
                  onToggleMenu={() => toggleMenu(assinatura.id)}
                  onVisualizar={abrirVisualizacao}
                  onConfirmarPagamento={abrirConfirmacaoPagamento}
                  onCancelar={abrirCancelamento}
                />
              ))}

              {assinaturasFiltradas.length === 0 && (
                <TableEmptyRow
                  colSpan={6}
                  message="Nenhuma assinatura encontrada."
                />
              )}
            </tbody>
          </table>
        </div>
      </ListPanel>

      {modalNovaAssinatura && (
        <NovaAssinaturaModal
          clientes={clientesAssinaturaMock}
          planos={planosAssinaturaMock}
          onClose={() => setModalNovaAssinatura(false)}
          onSalvar={adicionarAssinatura}
        />
      )}

      {modalVerificarVencidas && (
        <VerificarAssinaturasVencidasModal
          onClose={() => setModalVerificarVencidas(false)}
          onConfirmar={verificarVencidas}
        />
      )}

      {assinaturaVisualizando && (
        <VisualizarAssinaturaModal
          assinatura={assinaturaVisualizando}
          onClose={() => setAssinaturaVisualizando(null)}
        />
      )}

      {assinaturaConfirmandoPagamento && (
        <ConfirmarPagamentoAssinaturaModal
          assinatura={assinaturaConfirmandoPagamento}
          onClose={() => setAssinaturaConfirmandoPagamento(null)}
          onConfirmar={confirmarPagamento}
        />
      )}

      {assinaturaCancelando && (
        <CancelarAssinaturaModal
          assinatura={assinaturaCancelando}
          onClose={() => setAssinaturaCancelando(null)}
          onConfirmar={cancelarAssinatura}
        />
      )}
    </>
  );
};
