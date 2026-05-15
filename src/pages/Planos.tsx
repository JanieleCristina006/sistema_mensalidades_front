import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { AlterarStatusPlanoModal } from "../components/AlterarStatusPlanoModal";
import { EditarPlanoModal } from "../components/EditarPlanoModal";
import { ExcluirPlanoModal } from "../components/ExcluirPlanoModal";
import { NovoPlanoModal } from "../components/NovoPlanoModal";
import { PlanosFiltro } from "../components/PlanosFiltro";
import { PlanoTableRow } from "../components/tables/PlanoTableRow";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { ListPanel } from "../components/ui/ListPanel";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { VisualizarPlanoModal } from "../components/VisualizarPlanoModal";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import type {
  NovoPlano,
  Plano,
  StatusPlanoFiltro,
} from "../types/planos";

export const Planos = () => {
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [busca, setBusca] = useState("");
  const [statusPlanoFiltro, setStatusPlanoFiltro] =
    useState<StatusPlanoFiltro>("todos");
  const [modalAberto, setModalAberto] = useState(false);
  const [planoVisualizando, setPlanoVisualizando] = useState<Plano | null>(null);
  const [planoEditando, setPlanoEditando] = useState<Plano | null>(
    null,
  );
  const [planoExcluindo, setPlanoExcluindo] = useState<Plano | null>(
    null,
  );
  const [planoAlterandoStatus, setPlanoAlterandoStatus] =
    useState<Plano | null>(null);

  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number>();

  useEffect(() => {
    const buscarPlanos = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          "https://sistemamensalidades.vps8317.panel.icontainer.cloud/planos",
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            method: "GET",
          },
        );

        const data = await response.json();
        setPlanos(data);
      } catch (error) {
        console.log(error);
      }
    };

    buscarPlanos();
  }, []);

  const planosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return planos.filter((plano) => {
      const correspondeBusca =
        plano.nome.toLowerCase().includes(termo) ||
        plano.descricao.toLowerCase().includes(termo) ||
        String(plano.id).includes(busca);

      const correspondeStatus =
        statusPlanoFiltro === "todos" ||
        (statusPlanoFiltro === "NULL"
          ? plano.status === null
          : plano.status === statusPlanoFiltro);

      return correspondeBusca && correspondeStatus;
    });
  }, [busca, planos, statusPlanoFiltro]);

  const {
    itensPaginados: planosPaginados,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(planosFiltrados);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, closeMenu, setPaginaAtual, statusPlanoFiltro]);

  const abrirModalNovoPlano = () => {
    closeMenu();
    setModalAberto(true);
  };

  const abrirModalVisualizarPlano = (plano: Plano) => {
    closeMenu();
    setPlanoVisualizando(plano);
  };

  const abrirModalEditarPlano = (plano: Plano) => {
    closeMenu();
    setPlanoEditando(plano);
  };

  const abrirModalExcluirPlano = (plano: Plano) => {
    closeMenu();
    setPlanoExcluindo(plano);
  };

  const abrirModalAlterarStatusPlano = (plano: Plano) => {
    closeMenu();
    setPlanoAlterandoStatus(plano);
  };

  const limparFiltros = () => {
    setBusca("");
    setStatusPlanoFiltro("todos");
    setPaginaAtual(1);
    closeMenu();
  };

  const adicionarPlano = (plano: NovoPlano) => {
    setPlanos((planosAtuais) => {
      const proximoId =
        Math.max(
          0,
          ...planosAtuais.map((planoAtual) => planoAtual.id),
        ) + 1;
      const agora = new Date().toISOString();

      return [
        {
          ...plano,
          atualizado_em: agora,
          criado_em: agora,
          id: proximoId,
        },
        ...planosAtuais,
      ];
    });

    setBusca("");
    setStatusPlanoFiltro("todos");
    setPaginaAtual(1);
    setModalAberto(false);
  };

  const editarPlano = (planoId: number, dadosPlano: NovoPlano) => {
    setPlanos((planosAtuais) =>
      planosAtuais.map((plano) =>
        plano.id === planoId
          ? {
              ...plano,
              ...dadosPlano,
              atualizado_em: new Date().toISOString(),
            }
          : plano,
      ),
    );

    setPlanoEditando(null);
  };

  const excluirPlano = (planoId: number) => {
    setPlanos((planosAtuais) =>
      planosAtuais.filter((plano) => plano.id !== planoId),
    );
    setPlanoVisualizando(null);
    setPlanoEditando(null);
    setPlanoExcluindo(null);
  };

  const alterarStatusPlano = (
    planoId: number,
    status: Plano["status"],
  ) => {
    setPlanos((planosAtuais) =>
      planosAtuais.map((plano) =>
        plano.id === planoId
          ? {
              ...plano,
              atualizado_em: new Date().toISOString(),
              status,
            }
          : plano,
      ),
    );

    setPlanoAlterandoStatus(null);
  };

  return (
    <>
      <ListPanel
        title="Lista de planos"
        description="Consulte planos, valores e status de disponibilidade."
        toolbar={
          <>
            <PlanosFiltro
              busca={busca}
              statusPlano={statusPlanoFiltro}
              onBuscaChange={setBusca}
              onStatusPlanoChange={setStatusPlanoFiltro}
              onLimparFiltros={limparFiltros}
            />

            <PrimaryButton icon={Plus} onClick={abrirModalNovoPlano}>
              Novo plano
            </PrimaryButton>
          </>
        }
        footer={
          <PaginatedFooter
            itemLabel="planos"
            paginaAtual={paginaAtual}
            primeiroItem={primeiroItem}
            setPaginaAtual={setPaginaAtual}
            totalItens={planosFiltrados.length}
            totalPaginas={totalPaginas}
            ultimoItem={ultimoItem}
            onPageChange={closeMenu}
          />
        }
      >
        <div>
          <table className="w-full table-fixed text-left">
            <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
              <tr>
                <th className="w-[50%] px-4 py-3 font-semibold md:w-[28%]">
                  Plano
                </th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Descricao
                </th>
                <th className="hidden px-4 py-3 font-semibold xl:table-cell">
                  Preco
                </th>
                <th className="w-[32%] px-4 py-3 font-semibold md:w-[16%]">
                  Status
                </th>
                <th className="hidden whitespace-nowrap px-4 py-3 font-semibold xl:table-cell">
                  Atualizado em
                </th>
                <th className="w-[24%] px-4 py-3 text-right font-semibold md:w-[12%]">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
              {planosPaginados.map((plano) => (
                <PlanoTableRow
                  key={plano.id}
                  plano={plano}
                  isMenuOpen={openId === plano.id}
                  onToggleMenu={() => toggleMenu(plano.id)}
                  onVisualizar={abrirModalVisualizarPlano}
                  onEditar={abrirModalEditarPlano}
                  onAlterarStatus={abrirModalAlterarStatusPlano}
                  onExcluir={abrirModalExcluirPlano}
                />
              ))}

              {planosFiltrados.length === 0 && (
                <TableEmptyRow
                  colSpan={6}
                  message="Nenhum plano encontrado."
                />
              )}
            </tbody>
          </table>
        </div>
      </ListPanel>

      {modalAberto && (
        <NovoPlanoModal
          onClose={() => setModalAberto(false)}
          onSalvar={adicionarPlano}
        />
      )}

      {planoVisualizando && (
        <VisualizarPlanoModal
          plano={planoVisualizando}
          onClose={() => setPlanoVisualizando(null)}
        />
      )}

      {planoEditando && (
        <EditarPlanoModal
          plano={planoEditando}
          onClose={() => setPlanoEditando(null)}
          onSalvar={editarPlano}
        />
      )}

      {planoExcluindo && (
        <ExcluirPlanoModal
          plano={planoExcluindo}
          onClose={() => setPlanoExcluindo(null)}
          onConfirmar={excluirPlano}
        />
      )}

      {planoAlterandoStatus && (
        <AlterarStatusPlanoModal
          plano={planoAlterandoStatus}
          onClose={() => setPlanoAlterandoStatus(null)}
          onSalvar={alterarStatusPlano}
        />
      )}
    </>
  );
};
