import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Plus } from "lucide-react";

import { ClientesFiltro } from "../components/ClientesFiltro";

import { AlterarStatusClienteModal } from "../components/AlterarStatusClienteModal";

import { EditarClienteModal } from "../components/EditarClienteModal";

import { NovaAssinaturaModal } from "../components/NovaAssinaturaModal";

import { NovoClienteModal } from "../components/NovoClienteModal";

import { VisualizarClienteModal } from "../components/VisualizarClienteModal";

import { ClienteTableRow } from "../components/tables/ClienteTableRow";

import { ListPanel } from "../components/ui/ListPanel";

import { PaginatedFooter } from "../components/ui/PaginatedFooter";

import { PrimaryButton } from "../components/ui/PrimaryButton";

import { TableEmptyRow } from "../components/ui/TableEmptyRow";

import { Spinner } from "../components/Spnnier";

import { usePagination } from "../hooks/usePagination";

import { useRowActionMenu } from "../hooks/useRowActionMenu";

import type {
  ClienteComStatusAssinatura,
  NovoCliente,
  PlanoAssinatura,
} from "../types/clientes";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

export const Clientes = () => {
  const [clientes, setClientes] =
    useState<
      ClienteComStatusAssinatura[]
    >([]);

  const [planos, setPlanos] =
    useState<PlanoAssinatura[]>(
      []
    );

  const [loading, setLoading] =
    useState(true);

  const [busca, setBusca] =
    useState("");

  const [status, setStatus] =
    useState("ALL");

  const [modalAberto, setModalAberto] =
    useState(false);

  const [
    clienteVisualizando,
    setClienteVisualizando,
  ] =
    useState<ClienteComStatusAssinatura | null>(
      null
    );

  const [
    clienteEditando,
    setClienteEditando,
  ] =
    useState<ClienteComStatusAssinatura | null>(
      null
    );

  const [
    clienteAlterandoStatus,
    setClienteAlterandoStatus,
  ] =
    useState<ClienteComStatusAssinatura | null>(
      null
    );

  const [
    clienteNovaAssinatura,
    setClienteNovaAssinatura,
  ] =
    useState<ClienteComStatusAssinatura | null>(
      null
    );

  const {
    closeMenu,
    openId,
    toggleMenu,
  } = useRowActionMenu<number>();

  useEffect(() => {
    const carregarDados =
      async () => {
        try {
          setLoading(true);

          const token =
            localStorage.getItem(
              "token"
            );

          const headers = {
            Authorization: `Bearer ${token}`,

            "Content-Type":
              "application/json",
          };

          const [
            clientesRes,
            planosRes,
          ] = await Promise.all([
            fetch(
              `${API_URL}/clientes`,
              {
                headers,
              }
            ),

            fetch(
              `${API_URL}/planos`,
              {
                headers,
              }
            ),
          ]);

          if (
            !clientesRes.ok ||
            !planosRes.ok
          ) {
            throw new Error(
              "Erro ao carregar dados"
            );
          }

          const [
            clientesData,
            planosData,
          ] = await Promise.all([
            clientesRes.json(),
            planosRes.json(),
          ]);

          setClientes(
            clientesData
          );

          setPlanos(planosData);
        } catch (error) {
          console.log(
            "Erro ao carregar dados:",
            error
          );
        } finally {
          setLoading(false);
        }
      };

    carregarDados();
  }, []);

  const clientesFiltrados =
    useMemo(() => {
      const termo =
        busca.trim().toLowerCase();

      return clientes.filter(
        (cliente) => {
          const cpfLimpo =
            cliente.cpf.replace(
              /\D/g,
              ""
            );

          const buscaLimpa =
            busca.replace(
              /\D/g,
              ""
            );

          const correspondeBusca =
            cliente.nome
              .toLowerCase()
              .includes(termo) ||

            cliente.email
              .toLowerCase()
              .includes(termo) ||

            cpfLimpo.includes(
              buscaLimpa
            );

          const correspondeStatus =
            status === "ALL" ||
            cliente.status ===
              status;

          return (
            correspondeBusca &&
            correspondeStatus
          );
        }
      );
    }, [
      busca,
      status,
      clientes,
    ]);

  const {
    itensPaginados:
      clientesPaginados,

    paginaAtual,

    primeiroItem,

    setPaginaAtual,

    totalPaginas,

    ultimoItem,
  } = usePagination(
    clientesFiltrados
  );

  useEffect(() => {
    setPaginaAtual(1);

    closeMenu();
  }, [
    busca,
    status,
    closeMenu,
    setPaginaAtual,
  ]);

  const limparFiltros = () => {
    setBusca("");

    setStatus("ALL");

    setPaginaAtual(1);

    closeMenu();
  };

  const editarCliente =
    async (
      clienteId: number,
      dados: NovoCliente
    ) => {
      try {
        const token =
          localStorage.getItem(
            "token"
          );

        const response =
          await fetch(
            `${API_URL}/clientes/${clienteId}`,
            {
              method: "PUT",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization: `Bearer ${token}`,
              },

              body: JSON.stringify(
                {
                  nome: dados.nome,

                  email:
                    dados.email,

                  cpf: dados.cpf,

                  telefone:
                    dados.telefone,
                }
              ),
            }
          );

        if (!response.ok) {
          throw new Error(
            "Erro ao atualizar cliente"
          );
        }

        setClientes((prev) =>
          prev.map((cliente) =>
            cliente.id ===
            clienteId
              ? {
                  ...cliente,
                  ...dados,
                }
              : cliente
          )
        );

        setClienteEditando(
          null
        );
      } catch (error) {
        console.log(error);
      }
    };

  const alterarStatusCliente =
    (
      clienteId: number,
      status:
        | "ACTIVE"
        | "INACTIVE"
    ) => {
      setClientes((prev) =>
        prev.map((cliente) =>
          cliente.id ===
          clienteId
            ? {
                ...cliente,
                status,
              }
            : cliente
        )
      );

      setClienteAlterandoStatus(
        null
      );
    };

  return (
    <>
      <ListPanel
        title="Lista de clientes"
        description="Consulte clientes e dados de contato."
        toolbar={
          <>
            <ClientesFiltro
              busca={busca}
              status={status}
              onBuscaChange={
                setBusca
              }
              onStatusChange={
                setStatus
              }
              onLimparFiltros={
                limparFiltros
              }
            />

            <PrimaryButton
              icon={Plus}
              onClick={() =>
                setModalAberto(
                  true
                )
              }
            >
              Novo cliente
            </PrimaryButton>
          </>
        }
        footer={
          <PaginatedFooter
            itemLabel="clientes"
            paginaAtual={
              paginaAtual
            }
            primeiroItem={
              primeiroItem
            }
            setPaginaAtual={
              setPaginaAtual
            }
            totalItens={
              clientesFiltrados.length
            }
            totalPaginas={
              totalPaginas
            }
            ultimoItem={
              ultimoItem
            }
            onPageChange={
              closeMenu
            }
          />
        }
      >
        {loading ? (
          <div className="flex h-60 items-center justify-center">
            <Spinner />
          </div>
        ) : (
          <table className="w-full table-fixed text-left">
            <thead className="bg-(--color-background) text-xs uppercase tracking-wide text-(--color-text-secondary)">
              <tr>
                <th className="w-[50%] px-4 py-3 md:w-[28%]">
                  Cliente
                </th>

                <th className="hidden px-4 py-3 md:table-cell">
                  Email
                </th>

                <th className="hidden px-4 py-3 xl:table-cell">
                  CPF
                </th>

                <th className="hidden px-4 py-3 xl:table-cell">
                  Telefone
                </th>

                <th className="hidden px-4 py-3 md:table-cell">
                  Status
                </th>

                <th className="w-[24%] px-4 py-3 text-right md:w-[12%]">
                  Ações
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)]">
              {clientesPaginados.map(
                (cliente) => (
                  <ClienteTableRow
                    key={
                      cliente.id
                    }
                    cliente={
                      cliente
                    }
                    isMenuOpen={
                      openId ===
                      cliente.id
                    }
                    onToggleMenu={() =>
                      toggleMenu(
                        cliente.id
                      )
                    }
                    onVisualizar={
                      setClienteVisualizando
                    }
                    onEditar={
                      setClienteEditando
                    }
                    onExcluir={
                      setClienteAlterandoStatus
                    }
                  />
                )
              )}

              {clientesFiltrados.length ===
                0 && (
                <TableEmptyRow
                  colSpan={6}
                  message="Nenhum cliente encontrado."
                />
              )}
            </tbody>
          </table>
        )}
      </ListPanel>

      {modalAberto && (
        <NovoClienteModal
          onClose={() =>
            setModalAberto(
              false
            )
          }
          planos={planos}
        />
      )}

      {clienteVisualizando && (
        <VisualizarClienteModal
          cliente={
            clienteVisualizando
          }
          onClose={() =>
            setClienteVisualizando(
              null
            )
          }
          onNovaAssinatura={
            setClienteNovaAssinatura
          }
        />
      )}

      {clienteEditando && (
        <EditarClienteModal
          cliente={
            clienteEditando
          }
          onClose={() =>
            setClienteEditando(
              null
            )
          }
          onSalvar={
            editarCliente
          }
        />
      )}

      {clienteAlterandoStatus && (
        <AlterarStatusClienteModal
          cliente={
            clienteAlterandoStatus
          }
          onClose={() =>
            setClienteAlterandoStatus(
              null
            )
          }
          onConfirmar={
            alterarStatusCliente
          }
        />
      )}

      {clienteNovaAssinatura && (
        <NovaAssinaturaModal
          cliente={
            clienteNovaAssinatura
          }
          planos={planos}
          onClose={() =>
            setClienteNovaAssinatura(
              null
            )
          }
          onSalvar={() => {}}
        />
      )}
    </>
  );
};