import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { AlterarStatusPlanoModal } from "../components/AlterarStatusPlanoModal";
import { EditarPlanoModal } from "../components/EditarPlanoModal";
import { ExcluirPlanoModal } from "../components/ExcluirPlanoModal";
import { NovoPlanoModal } from "../components/NovoPlanoModal";
import { PlanosFiltro } from "../components/PlanosFiltro";
import { PlanoTableRow } from "../components/tables/PlanoTableRow";
import { ListPanel } from "../components/ui/ListPanel";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { TableLoadingRow } from "../components/ui/TableLoadingRow";
import { VisualizarPlanoModal } from "../components/VisualizarPlanoModal";

import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import { getAuthToken, isGuestUser } from "../utils/authToken";
import {
  READ_ONLY_VISITOR_MESSAGE,
  ensureCanMutate,
} from "../utils/guestAccess";

import type { Plano, StatusPlanoFiltro } from "../types/planos";

export const Planos = () => {
  const isReadOnlyVisitor = isGuestUser();
  const [planos, setPlanos] = useState<Plano[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [busca, setBusca] = useState("");
  const [statusPlanoFiltro, setStatusPlanoFiltro] =
    useState<StatusPlanoFiltro>("ACTIVE");

  const [modalAberto, setModalAberto] = useState(false);

  const [planoVisualizando, setPlanoVisualizando] =
    useState<Plano | null>(null);

  const [planoEditando, setPlanoEditando] =
    useState<Plano | null>(null);

  const [planoExcluindo, setPlanoExcluindo] =
    useState<Plano | null>(null);

  const [planoAlterandoStatus, setPlanoAlterandoStatus] =
    useState<Plano | null>(null);

  const { closeMenu, openId, toggleMenu } =
    useRowActionMenu<number>();


  const buscarPlanos = async () => {
    try {
      setIsLoading(true);

      const token = getAuthToken();

      const response = await fetch(
        "https://sistemamensalidades.vps8317.panel.icontainer.cloud/planos",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar planos");
      }

      const data = await response.json();
      setPlanos(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const alterarStatusPlanoApi = async (
    planoId: number,
    status: Plano["status"],
  ) => {
    const token = getAuthToken();

    const response = await fetch(
      `https://sistemamensalidades.vps8317.panel.icontainer.cloud/planos/${planoId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      },
    );

    if (!response.ok) {
      throw new Error("Erro ao atualizar status do plano");
    }

    return response.json();
  };

  useEffect(() => {
    buscarPlanos();
  }, []);



  const planosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return planos.filter((plano) => {
      const nome = plano.nome?.toLowerCase() ?? "";
      const descricao = plano.descricao?.toLowerCase() ?? "";

      const correspondeBusca =
        nome.includes(termo) ||
        descricao.includes(termo) ||
        String(plano.id ?? "").includes(busca);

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
  }, [busca, statusPlanoFiltro, closeMenu, setPaginaAtual]);



  const abrirModalNovoPlano = () => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setModalAberto(true);
  };

  const abrirModalVisualizarPlano = (plano: Plano) => {
    closeMenu();
    setPlanoVisualizando(plano);
  };

  const abrirModalEditarPlano = (plano: Plano) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setPlanoEditando(plano);
  };

  const abrirModalExcluirPlano = (plano: Plano) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setPlanoExcluindo(plano);
  };

  const abrirModalAlterarStatusPlano = (plano: Plano) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setPlanoAlterandoStatus(plano);
  };

  const editarPlano = async (planoId: number, formData: FormData) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      const response = await fetch(
        `https://sistemamensalidades.vps8317.panel.icontainer.cloud/planos/${planoId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error("Erro ao editar plano");
      }

      const planoAtualizado = await response.json();

      setPlanos((old) =>
        old.map((p) =>
          p.id === planoId ? planoAtualizado : p,
        ),
      );

      setPlanoEditando(null);
    } catch (error) {
      console.error(error);
    }
  };


  const excluirPlano = (planoId: number) => {
    if (!ensureCanMutate()) return;

    setPlanos((old) => old.filter((p) => p.id !== planoId));

    setPlanoVisualizando(null);
    setPlanoEditando(null);
    setPlanoExcluindo(null);
  };



  const alterarStatusPlano = async (
    planoId: number,
    status: Plano["status"],
  ) => {
    if (!ensureCanMutate()) return;

    try {
      const planoAtualizado = await alterarStatusPlanoApi(
        planoId,
        status,
      );

      setPlanos((old) =>
        old.map((p) =>
          p.id === planoId ? planoAtualizado : p,
        ),
      );

      setPlanoAlterandoStatus(null);
    } catch (error) {
      console.error(error);
    }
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
            />

            <PrimaryButton
              icon={Plus}
              onClick={abrirModalNovoPlano}
              disabled={isReadOnlyVisitor}
              title={isReadOnlyVisitor ? READ_ONLY_VISITOR_MESSAGE : undefined}
            >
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
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-[40rem] table-fixed text-left md:min-w-[48rem] xl:min-w-full">
            <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
              <tr>
                <th className="w-[52%] px-3 py-3 font-semibold md:w-[28%] md:px-4">
                  Plano
                </th>

                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Descrição
                </th>

                <th className="hidden px-4 py-3 font-semibold xl:table-cell">
                  Preço
                </th>

                <th className="w-[30%] px-3 py-3 font-semibold md:w-[16%] md:px-4">
                  Status
                </th>

                <th className="hidden whitespace-nowrap px-4 py-3 font-semibold xl:table-cell">
                  Atualizado em
                </th>

                <th className="w-[18%] px-2 py-3 text-right font-semibold md:w-[12%] md:px-4">
                  Ações
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
              {isLoading ? (
                <TableLoadingRow colSpan={6} />
              ) : planosPaginados.length > 0 ? (
                planosPaginados.map((plano) => (
                  <PlanoTableRow
                    key={plano.id}
                    plano={plano}
                    isMenuOpen={openId === plano.id}
                    onToggleMenu={() => toggleMenu(plano.id)}
                    onVisualizar={abrirModalVisualizarPlano}
                    onEditar={abrirModalEditarPlano}
                    onAlterarStatus={abrirModalAlterarStatusPlano}
                    onExcluir={abrirModalExcluirPlano}
                    readOnly={isReadOnlyVisitor}
                  />
                ))
              ) : (
                <TableEmptyRow colSpan={6} message="Nenhum plano encontrado." />
              )}
            </tbody>
          </table>
        </div>
      </ListPanel>

      {modalAberto && (
        <NovoPlanoModal
          onClose={() => {
            setModalAberto(false);
            buscarPlanos();
          }}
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
