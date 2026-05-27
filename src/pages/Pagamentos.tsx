import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { ConfirmarPagamentoModal } from "../components/ConfirmarPagamentoModal";
import { ListPanel } from "../components/ui/ListPanel";
import { PagamentoTableRow } from "../components/tables/PagamentoTableRow";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { ClearFiltersButton } from "../components/ui/ClearFiltersButton";
import {
  FilterSelect,
  type FilterOption,
} from "../components/ui/FilterSelect";
import { SearchInput } from "../components/ui/SearchInput";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { TableLoadingRow } from "../components/ui/TableLoadingRow";
import { VisualizarPagamentoModal } from "../components/VisualizarPagamentoModal";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import { getAuthToken } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";
import type {
  ApiPagamento,
  Pagamento,
  PaymentMethod,
  PaymentStatus,
} from "../types/pagamentos";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

type ApiClientePagamento = {
  cpf?: string | null;
  nome?: string | null;
};

type PaymentStatusFilter = PaymentStatus | "todos";

const paymentMethods: PaymentMethod[] = ["CREDIT_CARD", "PIX"];
const paymentStatuses: PaymentStatus[] = [
  "FAILED",
  "PAID",
  "PENDING",
  "REFUNDED",
];
const paymentStatusFilterOptions: FilterOption<PaymentStatusFilter>[] = [
  { label: "Todos os status", value: "todos" },
  { label: "Pagos", value: "PAID" },
  { label: "Pendentes", value: "PENDING" },
  { label: "Falhos", value: "FAILED" },
  { label: "Reembolsados", value: "REFUNDED" },
];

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

const normalizarMetodo = (metodo: string | null): PaymentMethod | null => {
  if (!metodo) {
    return null;
  }

  const metodoNormalizado = metodo.toUpperCase() as PaymentMethod;

  return paymentMethods.includes(metodoNormalizado)
    ? metodoNormalizado
    : null;
};

const normalizarStatus = (status: string): PaymentStatus => {
  const statusNormalizado = status.toUpperCase() as PaymentStatus;

  return paymentStatuses.includes(statusNormalizado)
    ? statusNormalizado
    : "PENDING";
};

const normalizarValor = (valor: ApiPagamento["valor"]) => {
  const valorNormalizado = Number(String(valor).replace(",", "."));

  return Number.isFinite(valorNormalizado) ? valorNormalizado : 0;
};

const normalizarAssinaturaId = (pagamento: ApiPagamento) => {
  const assinaturaId =
    pagamento.assinatura_id ??
    pagamento.assinaturaId ??
    pagamento.id_assinatura ??
    pagamento.idAssinatura;

  const id = Number(assinaturaId);

  return Number.isFinite(id) ? id : null;
};

const normalizarObservacao = (pagamento: ApiPagamento) => {
  const observacao = pagamento.obs ?? pagamento.observacao;

  return observacao ? String(observacao) : null;
};

const normalizarDataPagamento = (pagamento: ApiPagamento) =>
  pagamento.data_pagamento ??
  pagamento.dataPagamento ??
  pagamento.pago_em ??
  pagamento.pagoEm ??
  pagamento.confirmado_em ??
  pagamento.confirmadoEm ??
  null;

const normalizarCriadoEm = (pagamento: ApiPagamento) =>
  pagamento.criado_em ?? pagamento.criadoEm ?? null;

const normalizarChaveCliente = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const criarMapaCpfPorCliente = (clientes: unknown) => {
  const cpfPorCliente = new Map<string, string>();

  if (!Array.isArray(clientes)) {
    return cpfPorCliente;
  }

  clientes.forEach((cliente) => {
    const clienteAtual = cliente as ApiClientePagamento;
    const nome = String(clienteAtual.nome ?? "").trim();
    const cpf = String(clienteAtual.cpf ?? "").trim();

    if (nome && cpf) {
      cpfPorCliente.set(normalizarChaveCliente(nome), cpf);
    }
  });

  return cpfPorCliente;
};

const normalizarCpfCliente = (
  pagamento: ApiPagamento,
  cpfPorCliente: Map<string, string>,
) => {
  const cpf =
    pagamento.cpf ??
    pagamento.cliente_cpf ??
    pagamento.clienteCpf ??
    cpfPorCliente.get(normalizarChaveCliente(String(pagamento.cliente ?? "")));

  return cpf ? String(cpf) : null;
};

const normalizarPagamento = (
  pagamento: ApiPagamento,
  cpfPorCliente = new Map<string, string>(),
): Pagamento => {
  return {
    assinatura_id: normalizarAssinaturaId(pagamento),
    clienteNome: String(pagamento.cliente ?? ""),
    cpfCliente: normalizarCpfCliente(pagamento, cpfPorCliente),
    criado_em: normalizarCriadoEm(pagamento),
    data_pagamento: normalizarDataPagamento(pagamento),
    id: Number(pagamento.id),
    metodo: normalizarMetodo(pagamento.metodo),
    obs: normalizarObservacao(pagamento),
    planoNome: String(pagamento.plano ?? ""),
    referencia: String(pagamento.referencia ?? ""),
    status: normalizarStatus(String(pagamento.status ?? "")),
    valor: normalizarValor(pagamento.valor),
  };
};

export const Pagamentos = () => {
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] =
    useState<PaymentStatusFilter>("todos");
  const [pagamentoConfirmando, setPagamentoConfirmando] = useState<Pagamento | null>(null);
  const [pagamentoVisualizando, setPagamentoVisualizando] = useState<Pagamento | null>(null);
  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number>();

  const pagamentosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();
    const termoNumerico = busca.replace(/\D/g, "");

    return pagamentos.filter((pagamento) => {
      const cpfCliente = pagamento.cpfCliente ?? "";
      const cpfNumerico = cpfCliente.replace(/\D/g, "");
      const correspondeBusca =
        pagamento.clienteNome.toLowerCase().includes(termo) ||
        cpfCliente.toLowerCase().includes(termo) ||
        (termoNumerico !== "" && cpfNumerico.includes(termoNumerico)) ||
        pagamento.planoNome.toLowerCase().includes(termo) ||
        pagamento.referencia.toLowerCase().includes(termo) ||
        pagamento.status.toLowerCase().includes(termo) ||
        String(pagamento.id).includes(busca);
      const correspondeStatus =
        statusFiltro === "todos" || pagamento.status === statusFiltro;

      return correspondeBusca && correspondeStatus;
    });
  }, [pagamentos, busca, statusFiltro]);

  const {
    itensPaginados: pagamentosPaginados,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(pagamentosFiltrados);

  const buscarPagamentos = async () => {
    try {
      setIsLoading(true);

      const token = getAuthToken();

      if (!token) {
        toast.error("Sessao expirada. Faca login novamente.");
        setPagamentos([]);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const clientesRequest = fetch(`${API_URL}/clientes`, { headers }).catch(
        () => null,
      );

      const response = await fetch(`${API_URL}/pagamentos`, { headers });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        const message = getApiErrorMessage(data, "Erro ao buscar pagamentos");
        const authErrorMessage = message.toLowerCase();

        if (
          response.status === 401 ||
          response.status === 403 ||
          authErrorMessage.includes("access token") ||
          authErrorMessage.includes("refresh token")
        ) {
          toast.error("Sessao expirada. Faca login novamente.");
          setPagamentos([]);
          return;
        }

        throw new Error(message);
      }

      if (!Array.isArray(data)) {
        throw new Error("Resposta invalida ao buscar pagamentos");
      }

      const clientesResponse = await clientesRequest;
      const clientesBody =
        clientesResponse && clientesResponse.ok
          ? await clientesResponse.text()
          : "";
      const clientesData = clientesBody ? parseApiResponse(clientesBody) : [];
      const cpfPorCliente = criarMapaCpfPorCliente(clientesData);

      setPagamentos(
        data.map((pagamento) =>
          normalizarPagamento(pagamento as ApiPagamento, cpfPorCliente),
        ),
      );
    } catch (error) {
      console.error(error);
      toast.error("Nao foi possivel carregar os pagamentos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    buscarPagamentos();
  }, []);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, statusFiltro, closeMenu, setPaginaAtual]);

  const limparFiltros = () => {
    setBusca("");
    setStatusFiltro("todos");
    setPaginaAtual(1);
    closeMenu();
  };

  const abrirConfirmacaoPagamento = (pagamento: Pagamento) => {
    closeMenu();
    setPagamentoConfirmando(pagamento);
  };

  const abrirVisualizacaoPagamento = (pagamento: Pagamento) => {
    closeMenu();
    setPagamentoVisualizando(pagamento);
  };

  const confirmarPagamento = async (
    pagamento: Pagamento,
    metodo: PaymentMethod,
    obs: string,
  ) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Sessao expirada. Faca login novamente.");
        return;
      }

      const assinaturaId = pagamento.assinatura_id ?? pagamento.id;
      const observacao = obs || "Pagamento confirmado pela interface.";

      const response = await fetch(
        `${API_URL}/assinaturas/${assinaturaId}/confirmar-pagamento`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            metodo,
            obs: observacao,
          }),
        },
      );

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        const message = getApiErrorMessage(
          data,
          "Erro ao confirmar pagamento",
        );
        const authErrorMessage = message.toLowerCase();

        if (
          response.status === 401 ||
          response.status === 403 ||
          authErrorMessage.includes("access token") ||
          authErrorMessage.includes("refresh token")
        ) {
          toast.error("Sessao expirada. Faca login novamente.");
          return;
        }

        throw new Error(message);
      }

      toast.success("Pagamento confirmado com sucesso!");
      setPagamentoConfirmando(null);
      closeMenu();
      await buscarPagamentos();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Nao foi possivel confirmar o pagamento.",
      );
    }
  };

  return (
    <>
      <ListPanel
        ariaLabel="Pagamentos"
        title="Lista de pagamentos"
        description="Gerencie pagamentos e confirmacoes."
        toolbar={
          <>
            <SearchInput
              placeholder="Buscar pagamento..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />

            <FilterSelect
              ariaLabel="Filtrar pagamentos por status"
              value={statusFiltro}
              options={paymentStatusFilterOptions}
              onChange={setStatusFiltro}
            />

            {(busca.trim().length > 0 || statusFiltro !== "todos") && (
              <ClearFiltersButton onClick={limparFiltros}>
                Limpar filtros
              </ClearFiltersButton>
            )}
          </>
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
        <div className="min-w-0">
          <table className="w-full table-fixed text-left">
            <thead className="bg-(--color-background) text-xs uppercase tracking-wide text-(--color-text-secondary)">
              <tr>
                <th className="w-[58%] px-3 py-3 font-semibold sm:w-[34%] sm:px-4 md:w-[28%] xl:w-[24%]">
                  Cliente
                </th>
                <th className="hidden w-[18%] px-4 py-3 font-semibold sm:table-cell md:w-[14%]">
                  Valor
                </th>
                <th className="hidden w-[18%] px-4 py-3 font-semibold md:table-cell">
                  Plano
                </th>
                <th className="hidden w-[13%] px-4 py-3 font-semibold lg:table-cell">
                  Referencia
                </th>
                <th className="hidden w-[11%] px-4 py-3 font-semibold xl:table-cell">
                  Metodo
                </th>
                <th className="w-[28%] px-3 py-3 font-semibold sm:w-[18%] sm:px-4 md:w-[14%] xl:w-[12%]">
                  Status
                </th>
                <th className="w-[14%] px-2 py-3 text-right font-semibold sm:w-[12%] sm:px-4 md:w-[8%]">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
              {isLoading ? (
                <TableLoadingRow colSpan={7} />
              ) : pagamentosPaginados.length > 0 ? (
                pagamentosPaginados.map((pagamento) => (
                  <PagamentoTableRow
                    key={pagamento.id}
                    pagamento={pagamento}
                    isMenuOpen={openId === pagamento.id}
                    onToggleMenu={() => toggleMenu(pagamento.id)}
                    onConfirmarPagamento={abrirConfirmacaoPagamento}
                    onVisualizar={abrirVisualizacaoPagamento}
                  />
                ))
              ) : (
                <TableEmptyRow
                  colSpan={7}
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
          onConfirmar={(metodo, obs) =>
            confirmarPagamento(pagamentoConfirmando, metodo, obs)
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
