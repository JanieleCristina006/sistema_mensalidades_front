import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { Plus } from "lucide-react";
import { toast } from "react-toastify";

import {
  ClientesFiltro,
  type ClienteStatusFiltro,
} from "../components/ClientesFiltro";

import { AlterarStatusClienteModal } from "../components/AlterarStatusClienteModal";

import { EditarClienteModal } from "../components/EditarClienteModal";

import { NovaAssinaturaModal } from "../../assinaturas/components/NovaAssinaturaModal";

import { NovoClienteModal } from "../components/NovoClienteModal";

import { VisualizarClienteModal } from "../components/VisualizarClienteModal";
import { VisualizarAssinaturaModal } from "../../assinaturas/components/VisualizarAssinaturaModal";

import { ClienteTableRow } from "../components/ClienteTableRow";

import { ListPanel } from "../../../components/ui/ListPanel";

import { PaginatedFooter } from "../../../components/ui/PaginatedFooter";

import { PrimaryButton } from "../../../components/ui/PrimaryButton";

import { TableEmptyRow } from "../../../components/ui/TableEmptyRow";

import { Spinner } from "../../../components/Spnnier";

import { usePagination } from "../../../hooks/usePagination";

import { useRowActionMenu } from "../../../hooks/useRowActionMenu";
import { getAuthToken, isGuestUser } from "../../../utils/authToken";
import {
  READ_ONLY_VISITOR_MESSAGE,
  ensureCanMutate,
} from "../../../utils/guestAccess";

import type {
  ClienteComStatusAssinatura,
  AssinaturaCliente,
  NovoCliente,
  PlanoAssinatura,
} from "../types/clientes";
import type { Assinatura } from "../../assinaturas/types/assinaturas";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

const diasEmMs = 24 * 60 * 60 * 1000;

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

const adicionarDias = (data: Date, dias: number) =>
  new Date(data.getTime() + dias * diasEmMs).toISOString();

const parseApiResponse = (body: string): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
};

const getApiErrorMessage = (data: unknown, fallback: string) =>
  typeof data === "string"
    ? data
    : data && typeof data === "object" && !Array.isArray(data)
    ? (data as ApiErrorResponse).message ??
      (data as ApiErrorResponse).error ??
      fallback
    : fallback;

export const Clientes = () => {
  const isReadOnlyVisitor = isGuestUser();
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
    useState<ClienteStatusFiltro>("ACTIVE");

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

  const [
    assinaturaVisualizando,
    setAssinaturaVisualizando,
  ] = useState<Assinatura | null>(
    null
  );

  const {
    closeMenu,
    openId,
    toggleMenu,
  } = useRowActionMenu<number>();

  const carregarDados =
    useCallback(async () => {
      try {
        setLoading(true);

        const token = getAuthToken();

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
      } catch {
        toast.error(
          "Erro ao carregar clientes e planos."
        );
      } finally {
        setLoading(false);
      }
    }, []);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  const clientesFiltrados =
    useMemo(() => {
      const termo =
        busca.trim().toLowerCase();
      const termoNumerico =
        busca.replace(/\D/g, "");

      return clientes.filter(
        (cliente) => {
          const cpfLimpo =
            cliente.cpf.replace(
              /\D/g,
              ""
            );

          const correspondeBusca =
            termo === "" ||

            cliente.nome
              .toLowerCase()
              .includes(termo) ||

            cliente.email
              .toLowerCase()
              .includes(termo) ||

            (termoNumerico !== "" &&
              cpfLimpo.includes(
                termoNumerico
              ));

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

  const editarCliente =
    async (
      clienteId: number,
      dados: NovoCliente
    ) => {
      if (!ensureCanMutate()) return;

      try {
        const token = getAuthToken();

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
      } catch {
        toast.error(
          "Erro ao atualizar cliente."
        );
      }
    };

  const alterarStatusCliente =
    (
      clienteId: number,
      status:
        | "ACTIVE"
        | "INACTIVE"
    ) => {
      if (!ensureCanMutate()) return;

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

  const criarAssinaturaCliente =
    async (
      clienteId: number,
      planoId: number
    ) => {
      if (!ensureCanMutate()) return;

      try {
        const token = getAuthToken();

        if (!token) {
          toast.error(
            "Usuário não autenticado"
          );
          throw new Error(
            "Usuário não autenticado"
          );
        }

        const response =
          await fetch(
            `${API_URL}/clientes/${clienteId}/assinaturas`,
            {
              method: "POST",

              headers: {
                "Content-Type":
                  "application/json",

                Authorization: `Bearer ${token}`,
              },

              body: JSON.stringify(
                {
                  id_plano: planoId,
                }
              ),
            }
          );

        const responseBody =
          await response.text();

        const data = responseBody
          ? parseApiResponse(
              responseBody
            )
          : null;

        if (!response.ok) {
          throw new Error(
            getApiErrorMessage(
              data,
              "Erro ao criar assinatura"
            )
          );
        }

        const plano =
          planos.find(
            (planoAtual) =>
              planoAtual.id ===
              planoId
          );

        const agora = new Date();

        const assinaturaCriada =
          data &&
          typeof data === "object" &&
          !Array.isArray(data)
            ? (data as Partial<AssinaturaCliente>)
            : {};

        const novaAssinatura: AssinaturaCliente =
          {
            atualizado_em:
              assinaturaCriada.atualizado_em ??
              agora.toISOString(),
            client_id:
              assinaturaCriada.client_id ??
              clienteId,
            criado_em:
              assinaturaCriada.criado_em ??
              agora.toISOString(),
            data_inicio:
              assinaturaCriada.data_inicio ??
              agora.toISOString(),
            data_ultimo_pagamento:
              assinaturaCriada.data_ultimo_pagamento ??
              null,
            id:
              assinaturaCriada.id ??
              Date.now(),
            plano:
              assinaturaCriada.plano ??
              {
                id: planoId,
                nome:
                  plano?.nome ??
                  `Plano #${planoId}`,
              },
            plano_id:
              assinaturaCriada.plano_id ??
              planoId,
            proximo_vencimento:
              assinaturaCriada.proximo_vencimento ??
              adicionarDias(
                agora,
                30
              ),
            status:
              assinaturaCriada.status ??
              "PENDING",
          };

        setClientes((prev) =>
          prev.map((cliente) =>
            cliente.id === clienteId
              ? {
                  ...cliente,
                  assinaturas: [
                    novaAssinatura,
                    ...cliente.assinaturas,
                  ],
                }
              : cliente
          )
        );

        toast.success(
          "Assinatura criada com sucesso!"
        );
      } catch (error) {
        console.error(error);
        toast.error(
          error instanceof Error
            ? error.message
            : "Erro ao criar assinatura"
        );
        throw error;
      }
    };

  const visualizarAssinaturaCliente =
    (
      assinatura: AssinaturaCliente
    ) => {
      if (!clienteVisualizando) {
        return;
      }

      setAssinaturaVisualizando({
        atualizado_em:
          assinatura.atualizado_em,
        client_id:
          assinatura.client_id ??
          clienteVisualizando.id,
        client: {
          cpf: clienteVisualizando.cpf,
          email:
            clienteVisualizando.email,
          id: clienteVisualizando.id,
          nome: clienteVisualizando.nome,
        },
        criado_em:
          assinatura.criado_em,
        data_inicio:
          assinatura.data_inicio,
        data_ultimo_pagamento:
          assinatura.data_ultimo_pagamento,
        id: assinatura.id,
        plano_id:
          assinatura.plano_id,
        plano: {
          id: assinatura.plano.id,
          nome: assinatura.plano.nome,
          preco: assinatura.plano.preco ?? 0,
        },
        proximo_vencimento:
          assinatura.proximo_vencimento,
        status: assinatura.status,
      });
    };

  const abrirNovoCliente = () => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setModalAberto(true);
  };

  const abrirEdicaoCliente = (cliente: ClienteComStatusAssinatura) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setClienteEditando(cliente);
  };

  const abrirAlteracaoStatusCliente = (
    cliente: ClienteComStatusAssinatura
  ) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setClienteAlterandoStatus(cliente);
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
            />

            <PrimaryButton
              icon={Plus}
              onClick={abrirNovoCliente}
              disabled={isReadOnlyVisitor}
              title={isReadOnlyVisitor ? READ_ONLY_VISITOR_MESSAGE : undefined}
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
          <div className="min-w-0 overflow-x-auto">
            <table className="w-full min-w-[34rem] table-fixed text-left md:min-w-[48rem] xl:min-w-full">
            <thead className="bg-(--color-background) text-xs uppercase tracking-wide text-(--color-text-secondary)">
              <tr>
                <th className="w-[78%] px-3 py-3 md:w-[28%] md:px-4">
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

                <th className="w-[22%] px-2 py-3 text-right md:w-[12%] md:px-4">
                  Ações
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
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
                      abrirEdicaoCliente
                    }
                    onExcluir={
                      abrirAlteracaoStatusCliente
                    }
                    readOnly={isReadOnlyVisitor}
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
          </div>
        )}
      </ListPanel>

      {modalAberto && (
        <NovoClienteModal
          onClose={() =>
            setModalAberto(
              false
            )
          }
          onClienteCriado={
            carregarDados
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
          onVisualizarAssinatura={
            visualizarAssinaturaCliente
          }
        />
      )}

      {assinaturaVisualizando && (
        <VisualizarAssinaturaModal
          assinatura={
            assinaturaVisualizando
          }
          onClose={() =>
            setAssinaturaVisualizando(
              null
            )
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
          onSalvar={
            criarAssinaturaCliente
          }
        />
      )}
    </>
  );
};
