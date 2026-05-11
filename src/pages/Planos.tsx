import { useEffect, useMemo, useState } from "react";
import { Eye, MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { EditarPlanoModal } from "../components/EditarPlanoModal";
import { ExcluirPlanoModal } from "../components/ExcluirPlanoModal";
import { NovoPlanoModal } from "../components/NovoPlanoModal";
import { PlanosFiltro } from "../components/PlanosFiltro";
import { VisualizarPlanoModal } from "../components/VisualizarPlanoModal";
import type { NovoPlano, Plano, StatusPlanoFiltro } from "../types/planos";
import { formatarDataPlano, formatarPrecoPlano } from "../utils/planoFormatters";
import { getStatusPlanoStyle } from "../utils/statusPlano";

const planosMock: Plano[] = [
  {
    id: 1,
    banner:
      "https://orlandoseguros.com.br/wp-content/uploads/2016/08/banner-plano-saude.png",
    nome: "ultraconecta 500",
    descricao:
      "Assinatura basica de streaming, ping otimizado para jogos online",
    preco: "119.9",
    status: "ACTIVE",
    criado_em: "2026-04-29T12:21:34.626Z",
    atualizado_em: "2026-04-29T12:21:34.626Z",
  },
  {
    id: 2,
    banner:
      "https://img.freepik.com/free-vector/gradient-technology-futuristic-background_23-2149116406.jpg",
    nome: "TurboMax 700",
    descricao:
      "Plano intermediário com alta velocidade e suporte prioritário",
    preco: "149.9",
    status: "ACTIVE",
    criado_em: "2026-05-01T09:15:12.000Z",
    atualizado_em: "2026-05-01T09:15:12.000Z",
  },
  {
    id: 3,
    banner:
      "https://img.freepik.com/free-vector/digital-network-background-with-abstract-style_23-2149012219.jpg",
    nome: "Gamer Pro X",
    descricao:
      "Conexão premium com baixa latência e benefícios exclusivos para gamers",
    preco: "189.9",
    status: "ACTIVE",
    criado_em: "2026-05-02T14:40:21.000Z",
    atualizado_em: "2026-05-02T14:40:21.000Z",
  },
  {
    id: 4,
    banner:
      "https://img.freepik.com/free-vector/blue-technology-background_23-2149126220.jpg",
    nome: "StreamPlus Ultra",
    descricao:
      "Ideal para streaming em 4K e múltiplos dispositivos conectados",
    preco: "219.9",
    status: "ACTIVE",
    criado_em: "2026-05-03T11:05:47.000Z",
    atualizado_em: "2026-05-03T11:05:47.000Z",
  },
  {
    id: 5,
    banner:
      "https://img.freepik.com/free-vector/futuristic-technology-background_23-2148390330.jpg",
    nome: "Infinity Fiber 1G",
    descricao:
      "Plano empresarial com máxima estabilidade e velocidade ultrarrápida",
    preco: "299.9",
    status: "ACTIVE",
    criado_em: "2026-05-04T16:30:10.000Z",
    atualizado_em: "2026-05-04T16:30:10.000Z",
  },
];

const ITENS_POR_PAGINA = 6;

export const Planos = () => {
  const [planos, setPlanos] = useState<Plano[]>(planosMock);
  const [busca, setBusca] = useState("");
  const [statusPlanoFiltro, setStatusPlanoFiltro] =
    useState<StatusPlanoFiltro>("todos");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [modalAberto, setModalAberto] = useState(false);
  const [menuAcoesPlanoId, setMenuAcoesPlanoId] = useState<number | null>(null);
  const [planoVisualizando, setPlanoVisualizando] = useState<Plano | null>(
    null,
  );
  const [planoEditando, setPlanoEditando] = useState<Plano | null>(null);
  const [planoExcluindo, setPlanoExcluindo] = useState<Plano | null>(null);

  const planosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return planos.filter((plano) => {
      const correspondeBusca =
        plano.nome.toLowerCase().includes(termo) ||
        plano.descricao.toLowerCase().includes(termo) ||
        String(plano.id).includes(busca);

      const correspondeStatusPlano =
        statusPlanoFiltro === "todos" ||
        (statusPlanoFiltro === "NULL"
          ? plano.status === null
          : plano.status === statusPlanoFiltro);

      return correspondeBusca && correspondeStatusPlano;
    });
  }, [busca, planos, statusPlanoFiltro]);

  useEffect(() => {
    setPaginaAtual(1);
    setMenuAcoesPlanoId(null);
  }, [busca, statusPlanoFiltro]);

  useEffect(() => {
    if (menuAcoesPlanoId === null) {
      return;
    }

    const fecharMenu = () => setMenuAcoesPlanoId(null);

    window.addEventListener("click", fecharMenu);

    return () => window.removeEventListener("click", fecharMenu);
  }, [menuAcoesPlanoId]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(planosFiltrados.length / ITENS_POR_PAGINA),
  );

  useEffect(() => {
    setPaginaAtual((pagina) => Math.min(pagina, totalPaginas));
  }, [totalPaginas]);

  const planosPaginados = planosFiltrados.slice(
    (paginaAtual - 1) * ITENS_POR_PAGINA,
    paginaAtual * ITENS_POR_PAGINA,
  );

  const primeiroItem =
    planosFiltrados.length === 0
      ? 0
      : (paginaAtual - 1) * ITENS_POR_PAGINA + 1;
  const ultimoItem = Math.min(
    paginaAtual * ITENS_POR_PAGINA,
    planosFiltrados.length,
  );

  const abrirModalNovoPlano = () => {
    setMenuAcoesPlanoId(null);
    setModalAberto(true);
  };

  const fecharModalNovoPlano = () => {
    setModalAberto(false);
  };

  const abrirModalVisualizarPlano = (plano: Plano) => {
    setMenuAcoesPlanoId(null);
    setPlanoVisualizando(plano);
  };

  const fecharModalVisualizarPlano = () => {
    setPlanoVisualizando(null);
  };

  const abrirModalEditarPlano = (plano: Plano) => {
    setMenuAcoesPlanoId(null);
    setPlanoEditando(plano);
  };

  const fecharModalEditarPlano = () => {
    setPlanoEditando(null);
  };

  const abrirModalExcluirPlano = (plano: Plano) => {
    setMenuAcoesPlanoId(null);
    setPlanoExcluindo(plano);
  };

  const fecharModalExcluirPlano = () => {
    setPlanoExcluindo(null);
  };

  const limparFiltros = () => {
    setBusca("");
    setStatusPlanoFiltro("todos");
    setPaginaAtual(1);
    setMenuAcoesPlanoId(null);
  };

  const adicionarPlano = (plano: NovoPlano) => {
    setPlanos((planosAtuais) => {
      const proximoId =
        Math.max(0, ...planosAtuais.map((planoAtual) => planoAtual.id)) + 1;
      const agora = new Date().toISOString();

      return [
        {
          id: proximoId,
          ...plano,
          criado_em: agora,
          atualizado_em: agora,
        },
        ...planosAtuais,
      ];
    });

    setBusca("");
    setStatusPlanoFiltro("todos");
    setPaginaAtual(1);
    fecharModalNovoPlano();
  };

  const editarPlano = (planoId: number, dadosPlano: NovoPlano) => {
    setPlanos((planosAtuais) =>
      planosAtuais.map((plano) =>
        plano.id === planoId
          ? { ...plano, ...dadosPlano, atualizado_em: new Date().toISOString() }
          : plano,
      ),
    );

    fecharModalEditarPlano();
  };

  const excluirPlano = (planoId: number) => {
    setPlanos((planosAtuais) =>
      planosAtuais.filter((plano) => plano.id !== planoId),
    );
    setPlanoVisualizando(null);
    setPlanoEditando(null);
    fecharModalExcluirPlano();
  };

  return (
    <section className="space-y-4 p-4 2xl:space-y-6 2xl:p-6">
      <div className="rounded-2xl border border-(--color-border) bg-(--color-surface) shadow-sm">
        <div className="flex flex-col gap-3 border-b border-(--color-border) p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-(--color-text-primary)">
              Lista de planos
            </h2>
            <p className="mt-1 text-sm text-(--color-text-secondary)">
              Consulte planos, valores e status de disponibilidade.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <PlanosFiltro
              busca={busca}
              statusPlano={statusPlanoFiltro}
              onBuscaChange={setBusca}
              onStatusPlanoChange={setStatusPlanoFiltro}
              onLimparFiltros={limparFiltros}
            />
            <button
              type="button"
              onClick={abrirModalNovoPlano}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo plano
            </button>
          </div>
        </div>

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
                <th className="hidden px-4 py-3 font-semibold whitespace-nowrap xl:table-cell">
                  Atualizado em
                </th>
                <th className="w-[24%] px-4 py-3 text-right font-semibold md:w-[12%]">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)]">
              {planosPaginados.map((plano) => {
                const statusPlano = getStatusPlanoStyle(plano.status);
                const menuAberto = menuAcoesPlanoId === plano.id;

                return (
                  <tr
                    key={plano.id}
                    className="transition-colors hover:bg-[var(--color-background)]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--color-primary-soft)]">
                          <img
                            src={plano.banner}
                            alt={`Banner do plano ${plano.nome}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="block truncate font-semibold capitalize text-[var(--color-text-primary)]">
                            {plano.nome}
                          </span>
                          <span className="mt-0.5 block truncate text-xs font-semibold text-[var(--color-text-secondary)] xl:hidden">
                            {formatarPrecoPlano(plano.preco)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 text-sm text-(--color-text-secondary) md:table-cell">
                      <span className="block truncate">{plano.descricao}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-sm font-semibold text-(--color-text-primary) xl:table-cell">
                      {formatarPrecoPlano(plano.preco)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="rounded-full px-2.5 py-1 text-xs font-semibold"
                        style={{
                          backgroundColor: statusPlano.background,
                          color: statusPlano.color,
                        }}
                      >
                        {statusPlano.label}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 text-sm text-[var(--color-text-secondary)] whitespace-nowrap xl:table-cell">
                      <span className="block truncate whitespace-nowrap">
                        {formatarDataPlano(plano.atualizado_em)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div
                        className="relative inline-block"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={`Abrir acoes de ${plano.nome}`}
                          aria-expanded={menuAberto}
                          onClick={() =>
                            setMenuAcoesPlanoId((planoIdAberto) =>
                              planoIdAberto === plano.id ? null : plano.id,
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
                              onClick={() => abrirModalVisualizarPlano(plano)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                              Visualizar
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirModalEditarPlano(plano)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => abrirModalExcluirPlano(plano)}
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

              {planosFiltrados.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-sm text-[var(--color-text-secondary)]"
                  >
                    Nenhum plano encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--color-text-secondary)]">
            Mostrando {primeiroItem}-{ultimoItem} de {planosFiltrados.length}{" "}
            planos
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginaAtual === 1}
              onClick={() =>
                setPaginaAtual((pagina) => {
                  setMenuAcoesPlanoId(null);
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
                    setMenuAcoesPlanoId(null);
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
                  setMenuAcoesPlanoId(null);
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
        <NovoPlanoModal
          onClose={fecharModalNovoPlano}
          onSalvar={adicionarPlano}
        />
      )}

      {planoVisualizando && (
        <VisualizarPlanoModal
          plano={planoVisualizando}
          onClose={fecharModalVisualizarPlano}
        />
      )}

      {planoEditando && (
        <EditarPlanoModal
          plano={planoEditando}
          onClose={fecharModalEditarPlano}
          onSalvar={editarPlano}
        />
      )}

      {planoExcluindo && (
        <ExcluirPlanoModal
          plano={planoExcluindo}
          onClose={fecharModalExcluirPlano}
          onConfirmar={excluirPlano}
        />
      )}
    </section>
  );
};
