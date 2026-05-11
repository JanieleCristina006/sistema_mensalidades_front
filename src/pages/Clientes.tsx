import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  FilePlus,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { ClientesFiltro } from "../components/ClientesFiltro";
import { EditarClienteModal } from "../components/EditarClienteModal";
import { ExcluirClienteModal } from "../components/ExcluirClienteModal";
import { NovaAssinaturaModal } from "../components/NovaAssinaturaModal";
import { NovoClienteModal } from "../components/NovoClienteModal";
import { VisualizarClienteModal } from "../components/VisualizarClienteModal";
import type {
  ClienteComStatusAssinatura,
  NovoCliente,
  PlanoAssinatura,
  StatusAssinaturaFiltro,
} from "../types/clientes";
import { getStatusAssinaturaStyle } from "../utils/statusAssinatura";

const clientesMock: ClienteComStatusAssinatura[] = [
  {
    id: 1,
    nome: "Janiele Cristina",
    email: "janielecristina539@email.com",
    cpf: "155.958.937-12",
    telefone: "(35) 99755-4936",
    statusAssinatura: "CANCELLED",
    assinaturas: [
      {
        id: 7,
        planoId: 1,
        planoNome: "Plano Mensal",
        dataInicio: "01/05/2026",
        status: "CANCELLED",
      },
    ],
  },
  {
    id: 2,
    nome: "Maria Santos",
    email: "maria@email.com",
    cpf: "123.456.789-00",
    telefone: "(11) 91234-5678",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 6,
        planoId: 1,
        planoNome: "Plano Mensal",
        dataInicio: "26/04/2026",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: 3,
    nome: "Pedro Oliveira",
    email: "pedro@email.com",
    cpf: "456.789.123-00",
    telefone: "(31) 99876-5432",
    statusAssinatura: "PENDING",
    assinaturas: [
      {
        id: 8,
        planoId: 2,
        planoNome: "Plano Trimestral",
        dataInicio: "09/07/2024",
        status: "PENDING",
      },
    ],
  },
  {
    id: 4,
    nome: "Ana Costa",
    email: "ana@email.com",
    cpf: "987.654.321-00",
    telefone: "(21) 96543-2109",
    statusAssinatura: "OVERDUE",
    assinaturas: [
      {
        id: 9,
        planoId: 3,
        planoNome: "Plano Anual",
        dataInicio: "04/06/2024",
        status: "OVERDUE",
      },
    ],
  },
  {
    id: 5,
    nome: "Lucas Ferreira",
    email: "lucas@email.com",
    cpf: "321.654.987-10",
    telefone: "(41) 99811-2233",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 10,
        planoId: 2,
        planoNome: "Plano Trimestral",
        dataInicio: "10/03/2026",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: 6,
    nome: "Camila Rocha",
    email: "camila@email.com",
    cpf: "654.321.789-55",
    telefone: "(27) 99122-3344",
    statusAssinatura: "PENDING",
    assinaturas: [
      {
        id: 11,
        planoId: 1,
        planoNome: "Plano Mensal",
        dataInicio: "18/04/2026",
        status: "PENDING",
      },
    ],
  },
  {
    id: 7,
    nome: "Rafael Mendes",
    email: "rafael@email.com",
    cpf: "852.741.963-11",
    telefone: "(62) 99877-6655",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 12,
        planoId: 3,
        planoNome: "Plano Anual",
        dataInicio: "01/01/2026",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: 8,
    nome: "Fernanda Lima",
    email: "fernanda@email.com",
    cpf: "951.753.456-88",
    telefone: "(85) 98844-1122",
    statusAssinatura: "OVERDUE",
    assinaturas: [
      {
        id: 13,
        planoId: 2,
        planoNome: "Plano Trimestral",
        dataInicio: "15/02/2026",
        status: "OVERDUE",
      },
    ],
  },
  {
    id: 9,
    nome: "João Almeida",
    email: "joao@email.com",
    cpf: "741.852.963-74",
    telefone: "(71) 99111-7788",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 14,
        planoId: 1,
        planoNome: "Plano Mensal",
        dataInicio: "05/05/2026",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: 10,
    nome: "Patrícia Gomes",
    email: "patricia@email.com",
    cpf: "357.951.456-12",
    telefone: "(48) 99654-2231",
    statusAssinatura: "CANCELLED",
    assinaturas: [
      {
        id: 15,
        planoId: 3,
        planoNome: "Plano Anual",
        dataInicio: "08/08/2025",
        status: "CANCELLED",
      },
    ],
  },
  {
    id: 11,
    nome: "Bruno Martins",
    email: "bruno@email.com",
    cpf: "159.357.258-66",
    telefone: "(19) 99988-4455",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 16,
        planoId: 2,
        planoNome: "Plano Trimestral",
        dataInicio: "11/04/2026",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: 12,
    nome: "Juliana Ribeiro",
    email: "juliana@email.com",
    cpf: "456.123.789-45",
    telefone: "(98) 99775-6655",
    statusAssinatura: "PENDING",
    assinaturas: [
      {
        id: 17,
        planoId: 1,
        planoNome: "Plano Mensal",
        dataInicio: "20/04/2026",
        status: "PENDING",
      },
    ],
  },
  {
    id: 13,
    nome: "Thiago Souza",
    email: "thiago@email.com",
    cpf: "951.852.456-20",
    telefone: "(34) 99123-1122",
    statusAssinatura: "OVERDUE",
    assinaturas: [
      {
        id: 18,
        planoId: 2,
        planoNome: "Plano Trimestral",
        dataInicio: "14/01/2026",
        status: "OVERDUE",
      },
    ],
  },
  {
    id: 14,
    nome: "Aline Barbosa",
    email: "aline@email.com",
    cpf: "357.258.159-11",
    telefone: "(51) 99741-8520",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 19,
        planoId: 3,
        planoNome: "Plano Anual",
        dataInicio: "01/02/2026",
        status: "ACTIVE",
      },
    ],
  },
  {
    id: 15,
    nome: "Gabriel Nunes",
    email: "gabriel@email.com",
    cpf: "753.951.852-77",
    telefone: "(83) 99852-4563",
    statusAssinatura: "CANCELLED",
    assinaturas: [
      {
        id: 20,
        planoId: 1,
        planoNome: "Plano Mensal",
        dataInicio: "12/09/2025",
        status: "CANCELLED",
      },
    ],
  },
  {
    id: 16,
    nome: "Beatriz Carvalho",
    email: "beatriz@email.com",
    cpf: "852.456.741-99",
    telefone: "(92) 99441-7788",
    statusAssinatura: "ACTIVE",
    assinaturas: [
      {
        id: 21,
        planoId: 2,
        planoNome: "Plano Trimestral",
        dataInicio: "03/03/2026",
        status: "ACTIVE",
      },
    ],
  },
];

const planosMock: PlanoAssinatura[] = [
  { id: 1, nome: "Plano Mensal" },
  { id: 2, nome: "Plano Trimestral" },
  { id: 3, nome: "Plano Anual" },
];

const ITENS_POR_PAGINA = 6;

export const Clientes = () => {
  const [clientes, setClientes] =
    useState<ClienteComStatusAssinatura[]>(clientesMock);
  const [busca, setBusca] = useState("");
  const [statusAssinaturaFiltro, setStatusAssinaturaFiltro] =
    useState<StatusAssinaturaFiltro>("todos");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [modalAberto, setModalAberto] = useState(false);
  const [menuAcoesClienteId, setMenuAcoesClienteId] = useState<number | null>(
    null,
  );
  const [clienteVisualizando, setClienteVisualizando] =
    useState<ClienteComStatusAssinatura | null>(null);
  const [clienteEditando, setClienteEditando] =
    useState<ClienteComStatusAssinatura | null>(null);
  const [clienteExcluindo, setClienteExcluindo] =
    useState<ClienteComStatusAssinatura | null>(null);
  const [clienteNovaAssinatura, setClienteNovaAssinatura] =
    useState<ClienteComStatusAssinatura | null>(null);

  const clientesFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return clientes.filter((cliente) => {
      const correspondeBusca =
        cliente.nome.toLowerCase().includes(termo) ||
        cliente.email.toLowerCase().includes(termo) ||
        cliente.cpf.includes(busca);

      const correspondeStatusAssinatura =
        statusAssinaturaFiltro === "todos" ||
        (statusAssinaturaFiltro === "SEM_ASSINATURA"
          ? cliente.statusAssinatura === null
          : cliente.statusAssinatura === statusAssinaturaFiltro);

      return correspondeBusca && correspondeStatusAssinatura;
    });
  }, [busca, clientes, statusAssinaturaFiltro]);

  useEffect(() => {
    setPaginaAtual(1);
    setMenuAcoesClienteId(null);
  }, [busca, statusAssinaturaFiltro]);

  useEffect(() => {
    if (menuAcoesClienteId === null) {
      return;
    }

    const fecharMenu = () => setMenuAcoesClienteId(null);

    window.addEventListener("click", fecharMenu);

    return () => window.removeEventListener("click", fecharMenu);
  }, [menuAcoesClienteId]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(clientesFiltrados.length / ITENS_POR_PAGINA),
  );

  useEffect(() => {
    setPaginaAtual((pagina) => Math.min(pagina, totalPaginas));
  }, [totalPaginas]);

  const clientesPaginados = clientesFiltrados.slice(
    (paginaAtual - 1) * ITENS_POR_PAGINA,
    paginaAtual * ITENS_POR_PAGINA,
  );

  const primeiroItem =
    clientesFiltrados.length === 0
      ? 0
      : (paginaAtual - 1) * ITENS_POR_PAGINA + 1;
  const ultimoItem = Math.min(
    paginaAtual * ITENS_POR_PAGINA,
    clientesFiltrados.length,
  );

  const abrirModalNovoCliente = () => {
    setMenuAcoesClienteId(null);
    setModalAberto(true);
  };

  const fecharModalNovoCliente = () => {
    setModalAberto(false);
  };

  const abrirModalVisualizarCliente = (cliente: ClienteComStatusAssinatura) => {
    setMenuAcoesClienteId(null);
    setClienteVisualizando(cliente);
  };

  const fecharModalVisualizarCliente = () => {
    setClienteVisualizando(null);
  };

  const abrirModalEditarCliente = (cliente: ClienteComStatusAssinatura) => {
    setMenuAcoesClienteId(null);
    setClienteEditando(cliente);
  };

  const fecharModalEditarCliente = () => {
    setClienteEditando(null);
  };

  const abrirModalExcluirCliente = (cliente: ClienteComStatusAssinatura) => {
    setMenuAcoesClienteId(null);
    setClienteExcluindo(cliente);
  };

  const fecharModalExcluirCliente = () => {
    setClienteExcluindo(null);
  };

  const abrirModalNovaAssinatura = (cliente: ClienteComStatusAssinatura) => {
    setMenuAcoesClienteId(null);
    setClienteNovaAssinatura(cliente);
  };

  const fecharModalNovaAssinatura = () => {
    setClienteNovaAssinatura(null);
  };

  const limparFiltros = () => {
    setBusca("");
    setStatusAssinaturaFiltro("todos");
    setPaginaAtual(1);
    setMenuAcoesClienteId(null);
  };

  const adicionarCliente = (cliente: NovoCliente) => {
    setClientes((clientesAtuais) => {
      const proximoId =
        Math.max(0, ...clientesAtuais.map((cliente) => cliente.id)) + 1;

      return [
        {
          id: proximoId,
          ...cliente,
          statusAssinatura: null,
          assinaturas: [],
        },
        ...clientesAtuais,
      ];
    });

    setBusca("");
    setStatusAssinaturaFiltro("todos");
    setPaginaAtual(1);
    fecharModalNovoCliente();
  };

  const editarCliente = (clienteId: number, dadosCliente: NovoCliente) => {
    setClientes((clientesAtuais) =>
      clientesAtuais.map((cliente) =>
        cliente.id === clienteId ? { ...cliente, ...dadosCliente } : cliente,
      ),
    );

    fecharModalEditarCliente();
  };

  const excluirCliente = (clienteId: number) => {
    setClientes((clientesAtuais) =>
      clientesAtuais.filter((cliente) => cliente.id !== clienteId),
    );
    setClienteVisualizando(null);
    setClienteEditando(null);
    fecharModalExcluirCliente();
  };

  const adicionarAssinatura = (clienteId: number, planoId: number) => {
    const plano = planosMock.find((planoAtual) => planoAtual.id === planoId);

    if (!plano) {
      return;
    }

    setClientes((clientesAtuais) => {
      const proximoId =
        Math.max(
          0,
          ...clientesAtuais.flatMap((cliente) =>
            cliente.assinaturas.map((assinatura) => assinatura.id),
          ),
        ) + 1;

      const hoje = new Date().toLocaleDateString("pt-BR");

      return clientesAtuais.map((cliente) =>
        cliente.id === clienteId
          ? {
              ...cliente,
              statusAssinatura: "PENDING",
              assinaturas: [
                ...cliente.assinaturas,
                {
                  id: proximoId,
                  planoId: plano.id,
                  planoNome: plano.nome,
                  dataInicio: hoje,
                  status: "PENDING",
                },
              ],
            }
          : cliente,
      );
    });

    fecharModalNovaAssinatura();
  };

  return (
    <section className="space-y-4 p-4 2xl:space-y-6 2xl:p-6">
      <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-sm">
        <div className="flex flex-col gap-3 border-b border-(--color-border) p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-(--color-text-primary)">
              Lista de clientes
            </h2>
            <p className="mt-1 text-sm text-(--color-text-secondary)">
              Consulte clientes e dados de contato.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <ClientesFiltro
              busca={busca}
              statusAssinatura={statusAssinaturaFiltro}
              onBuscaChange={setBusca}
              onStatusAssinaturaChange={setStatusAssinaturaFiltro}
              onLimparFiltros={limparFiltros}
            />
            <button
              type="button"
              onClick={abrirModalNovoCliente}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo cliente
            </button>
          </div>
        </div>

        <div>
          <table className="w-full table-fixed text-left">
            <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
              <tr>
                <th className="w-[50%] px-4 py-3 font-semibold md:w-[32%]">
                  Cliente
                </th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Email
                </th>
                <th className="hidden px-4 py-3 font-semibold xl:table-cell">
                  CPF
                </th>
                <th className="hidden px-4 py-3 font-semibold whitespace-nowrap xl:table-cell">
                  Telefone
                </th>
                <th className="w-[32%] px-4 py-3 font-semibold md:w-[18%]">
                  Status assinatura
                </th>
                <th className="w-[24%] px-4 py-3 text-right font-semibold md:w-[12%]">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)]">
              {clientesPaginados.map((cliente) => {
                const statusAssinatura = getStatusAssinaturaStyle(
                  cliente.statusAssinatura,
                );
                const menuAberto = menuAcoesClienteId === cliente.id;

                return (
                  <tr
                    key={cliente.id}
                    className="transition-colors hover:bg-[var(--color-background)]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)]">
                          {cliente.nome
                            .split(" ")
                            .slice(0, 2)
                            .map((parte) => parte[0])
                            .join("")}
                        </div>
                        <span className="truncate font-semibold text-[var(--color-text-primary)]">
                          {cliente.nome}
                        </span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) md:table-cell">
                      <span className="block truncate">{cliente.email}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) xl:table-cell">
                      {cliente.cpf}
                    </td>
                    <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] whitespace-nowrap xl:table-cell">
                      <span className="block truncate whitespace-nowrap">
                        {cliente.telefone}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="rounded-full px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: statusAssinatura.background,
                          color: statusAssinatura.color,
                        }}
                      >
                        {statusAssinatura.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div
                        className="relative inline-block"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Abrir acoes de ${cliente.nome}`}
                          aria-expanded={menuAberto}
                          onClick={() =>
                            setMenuAcoesClienteId((clienteIdAberto) =>
                              clienteIdAberto === cliente.id
                                ? null
                                : cliente.id,
                            )
                          }
                          className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
                        >
                          <MoreVertical
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </button>

                        {menuAberto && (
                          <div className="absolute right-0 z-20 mt-2 w-48 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-sm shadow-lg">
                            <button
                              type="button"
                              onClick={() =>
                                abrirModalVisualizarCliente(cliente)
                              }
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                              Visualizar
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirModalEditarCliente(cliente)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirModalNovaAssinatura(cliente)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                            >
                              <FilePlus
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              Nova assinatura
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirModalExcluirCliente(cliente)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[var(--color-error)] hover:bg-[#EF4444]/10"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Excluir
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {clientesFiltrados.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-sm text-[var(--color-text-secondary)]"
                  >
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--color-text-secondary)]">
            Mostrando {primeiroItem}-{ultimoItem} de {clientesFiltrados.length}{" "}
            clientes
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginaAtual === 1}
              onClick={() =>
                setPaginaAtual((pagina) => {
                  setMenuAcoesClienteId(null);
                  return Math.max(1, pagina - 1);
                })
              }
              className="h-9 rounded-lg border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Anterior
            </button>

            {Array.from({ length: totalPaginas }, (_, index) => {
              const pagina = index + 1;
              const paginaAtiva = pagina === paginaAtual;

              return (
                <button
                  key={pagina}
                  type="button"
                  onClick={() => {
                    setMenuAcoesClienteId(null);
                    setPaginaAtual(pagina);
                  }}
                  className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                    paginaAtiva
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
              onClick={() =>
                setPaginaAtual((pagina) => {
                  setMenuAcoesClienteId(null);
                  return Math.min(totalPaginas, pagina + 1);
                })
              }
              className="h-9 rounded-lg border border-[var(--color-border)] px-3 text-sm font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Proxima
            </button>
          </div>
        </div>
      </div>

      {modalAberto && (
        <NovoClienteModal
          onClose={fecharModalNovoCliente}
          onSalvar={adicionarCliente}
        />
      )}

      {clienteVisualizando && (
        <VisualizarClienteModal
          cliente={clienteVisualizando}
          onClose={fecharModalVisualizarCliente}
        />
      )}

      {clienteEditando && (
        <EditarClienteModal
          cliente={clienteEditando}
          onClose={fecharModalEditarCliente}
          onSalvar={editarCliente}
        />
      )}

      {clienteExcluindo && (
        <ExcluirClienteModal
          cliente={clienteExcluindo}
          onClose={fecharModalExcluirCliente}
          onConfirmar={excluirCliente}
        />
      )}

      {clienteNovaAssinatura && (
        <NovaAssinaturaModal
          cliente={clienteNovaAssinatura}
          planos={planosMock}
          onClose={fecharModalNovaAssinatura}
          onSalvar={adicionarAssinatura}
        />
      )}
    </section>
  );
};
