import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

import { ConfirmarPagamentoModal } from "../components/ConfirmarPagamentoModal";
import { ListPanel } from "../components/ui/ListPanel";
import { PagamentoTableRow } from "../components/tables/PagamentoTableRow";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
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
import { getAuthToken, isGuestUser } from "../utils/authToken";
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
  assinaturas?: ApiAssinaturaClientePagamento[] | null;
  cpf?: string | null;
  nome?: string | null;
  status?: string | null;
};

type ApiAssinaturaClientePagamento = {
  id?: number | string | null;
  pagamentos?: ApiPagamentoCliente[] | null;
};

type ApiPagamentoCliente = {
  id?: number | string | null;
};

type MapasClientesPagamentos = {
  assinaturasAtivas: Set<number>;
  assinaturaIdPorPagamento: Map<number, number>;
  clientesAtivos: Set<string>;
  cpfPorCliente: Map<string, string>;
  possuiClientes: boolean;
};

type PaymentStatusFilter = PaymentStatus | "todos";
type MonthFilter =
  | "01"
  | "02"
  | "03"
  | "04"
  | "05"
  | "06"
  | "07"
  | "08"
  | "09"
  | "10"
  | "11"
  | "12";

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

const monthFilterOptions: FilterOption<MonthFilter>[] = [
  { label: "Janeiro", value: "01" },
  { label: "Fevereiro", value: "02" },
  { label: "Março", value: "03" },
  { label: "Abril", value: "04" },
  { label: "Maio", value: "05" },
  { label: "Junho", value: "06" },
  { label: "Julho", value: "07" },
  { label: "Agosto", value: "08" },
  { label: "Setembro", value: "09" },
  { label: "Outubro", value: "10" },
  { label: "Novembro", value: "11" },
  { label: "Dezembro", value: "12" },
];

const isMonthFilter = (value: string): value is MonthFilter =>
  monthFilterOptions.some((option) => option.value === value);

const getStatusFiltroFromParam = (
  status: string | null,
): PaymentStatusFilter => {
  if (status?.toLowerCase() === "todos") {
    return "todos";
  }

  const statusNormalizado = String(status ?? "").toUpperCase() as PaymentStatus;

  return paymentStatuses.includes(statusNormalizado)
    ? statusNormalizado
    : "PAID";
};

const getMesAtual = (): MonthFilter => {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");

  return isMonthFilter(mes) ? mes : "01";
};

const getMesFiltroFromParam = (mes: string | null): MonthFilter => {
  const mesNormalizado = mes?.match(/^\d{4}-(\d{2})$/)?.[1] ?? mes ?? "";

  return isMonthFilter(mesNormalizado) ? mesNormalizado : getMesAtual();
};

const normalizarReferenciaMes = (referencia: string) => {
  const referenciaLimpa = referencia.trim();
  const referenciaComBarra = referenciaLimpa.match(/^(\d{1,2})\/(\d{4})$/);

  if (referenciaComBarra) {
    const [, mes] = referenciaComBarra;
    const mesFormatado = mes.padStart(2, "0");

    return isMonthFilter(mesFormatado) ? mesFormatado : referenciaLimpa;
  }

  const referenciaIso = referenciaLimpa.match(/^(\d{4})-(\d{2})/);

  if (referenciaIso) {
    const [, , mes] = referenciaIso;

    return isMonthFilter(mes) ? mes : referenciaLimpa;
  }

  return referenciaLimpa;
};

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

const normalizarAssinaturaId = (
  pagamento: ApiPagamento,
  assinaturaIdPorPagamento: Map<number, number>,
) => {
  const assinaturaId =
    pagamento.assinatura_id ??
    pagamento.assinaturaId ??
    pagamento.id_assinatura ??
    pagamento.idAssinatura ??
    assinaturaIdPorPagamento.get(Number(pagamento.id));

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

const isClientePagamentoAtivo = (cliente: ApiClientePagamento) =>
  String(cliente.status ?? "").toUpperCase() === "ACTIVE";

const criarMapasClientesPagamentos = (
  clientes: unknown,
): MapasClientesPagamentos => {
  const assinaturasAtivas = new Set<number>();
  const cpfPorCliente = new Map<string, string>();
  const clientesAtivos = new Set<string>();
  const assinaturaIdPorPagamento = new Map<number, number>();

  if (!Array.isArray(clientes)) {
    return {
      assinaturasAtivas,
      assinaturaIdPorPagamento,
      clientesAtivos,
      cpfPorCliente,
      possuiClientes: false,
    };
  }

  clientes.forEach((cliente) => {
    const clienteAtual = cliente as ApiClientePagamento;
    const nome = String(clienteAtual.nome ?? "").trim();
    const cpf = String(clienteAtual.cpf ?? "").trim();
    const clienteAtivo = isClientePagamentoAtivo(clienteAtual);

    if (nome && cpf) {
      cpfPorCliente.set(normalizarChaveCliente(nome), cpf);
    }

    if (nome && clienteAtivo) {
      clientesAtivos.add(normalizarChaveCliente(nome));
    }

    clienteAtual.assinaturas?.forEach((assinatura) => {
      const assinaturaId = Number(assinatura.id);

      if (!Number.isFinite(assinaturaId)) {
        return;
      }

      if (clienteAtivo) {
        assinaturasAtivas.add(assinaturaId);
      }

      assinatura.pagamentos?.forEach((pagamento) => {
        const pagamentoId = Number(pagamento.id);

        if (Number.isFinite(pagamentoId)) {
          assinaturaIdPorPagamento.set(pagamentoId, assinaturaId);
        }
      });
    });
  });

  return {
    assinaturasAtivas,
    assinaturaIdPorPagamento,
    clientesAtivos,
    cpfPorCliente,
    possuiClientes: true,
  };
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
  mapas: MapasClientesPagamentos = {
    assinaturasAtivas: new Set<number>(),
    assinaturaIdPorPagamento: new Map<number, number>(),
    clientesAtivos: new Set<string>(),
    cpfPorCliente: new Map<string, string>(),
    possuiClientes: false,
  },
): Pagamento => {
  return {
    assinatura_id: normalizarAssinaturaId(
      pagamento,
      mapas.assinaturaIdPorPagamento,
    ),
    clienteNome: String(pagamento.cliente ?? ""),
    cpfCliente: normalizarCpfCliente(pagamento, mapas.cpfPorCliente),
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

const isPagamentoDeClienteAtivo = (
  pagamento: Pagamento,
  mapas: MapasClientesPagamentos,
) => {
  if (!mapas.possuiClientes) {
    return true;
  }

  if (pagamento.assinatura_id) {
    return mapas.assinaturasAtivas.has(Number(pagamento.assinatura_id));
  }

  return mapas.clientesAtivos.has(normalizarChaveCliente(pagamento.clienteNome));
};

export const Pagamentos = () => {
  const isReadOnlyVisitor = isGuestUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusUrlParam = searchParams.get("status");
  const mesUrlParam = searchParams.get("mes");
  const pagamentoUrlParam = searchParams.get("pagamento");
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] =
    useState<PaymentStatusFilter>(() =>
      getStatusFiltroFromParam(statusUrlParam),
    );
  const [mesFiltro, setMesFiltro] = useState<MonthFilter>(() =>
    getMesFiltroFromParam(mesUrlParam),
  );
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
      const correspondeMes =
        normalizarReferenciaMes(pagamento.referencia) === mesFiltro;

      return correspondeBusca && correspondeStatus && correspondeMes;
    });
  }, [pagamentos, busca, statusFiltro, mesFiltro]);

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
        toast.error("Sessão expirada. Faça login novamente.");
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
          toast.error("Sessão expirada. Faça login novamente.");
          setPagamentos([]);
          return;
        }

        throw new Error(message);
      }

      if (!Array.isArray(data)) {
        throw new Error("Resposta inválida ao buscar pagamentos");
      }

      const clientesResponse = await clientesRequest;
      const clientesBody =
        clientesResponse && clientesResponse.ok
          ? await clientesResponse.text()
          : "";
      const clientesData = clientesBody ? parseApiResponse(clientesBody) : null;
      const mapasClientesPagamentos =
        criarMapasClientesPagamentos(clientesData);

      setPagamentos(
        data
          .map((pagamento) =>
            normalizarPagamento(
              pagamento as ApiPagamento,
              mapasClientesPagamentos,
            ),
          )
          .filter((pagamento) =>
            isPagamentoDeClienteAtivo(pagamento, mapasClientesPagamentos),
          ),
      );
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível carregar os pagamentos.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    buscarPagamentos();
  }, []);

  useEffect(() => {
    setStatusFiltro(getStatusFiltroFromParam(statusUrlParam));
  }, [statusUrlParam]);

  useEffect(() => {
    setMesFiltro(getMesFiltroFromParam(mesUrlParam));
  }, [mesUrlParam]);

  useEffect(() => {
    const pagamentoId = Number(pagamentoUrlParam);

    if (!Number.isFinite(pagamentoId)) {
      return;
    }

    const pagamento = pagamentos.find(
      (pagamentoAtual) => pagamentoAtual.id === pagamentoId,
    );

    if (!pagamento) {
      return;
    }

    setPagamentoVisualizando((pagamentoAtual) =>
      pagamentoAtual?.id === pagamento.id ? pagamentoAtual : pagamento,
    );
  }, [pagamentoUrlParam, pagamentos]);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, statusFiltro, mesFiltro, closeMenu, setPaginaAtual]);

  const handleStatusFiltroChange = (status: PaymentStatusFilter) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("status", status);
    nextParams.delete("pagamento");

    setStatusFiltro(status);
    setSearchParams(nextParams);
  };

  const handleMesFiltroChange = (mes: MonthFilter) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("mes", mes);
    nextParams.delete("pagamento");
    setMesFiltro(mes);
    setSearchParams(nextParams);
  };

  const abrirConfirmacaoPagamento = (pagamento: Pagamento) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setPagamentoConfirmando(pagamento);
  };

  const abrirVisualizacaoPagamento = (pagamento: Pagamento) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("pagamento", String(pagamento.id));
    closeMenu();
    setSearchParams(nextParams);
    setPagamentoVisualizando(pagamento);
  };

  const fecharVisualizacaoPagamento = () => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.delete("pagamento");
    setSearchParams(nextParams);
    setPagamentoVisualizando(null);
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
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      const assinaturaId = pagamento.assinatura_id;
      const observacao = obs || "Pagamento confirmado pela interface.";

      if (!assinaturaId) {
        toast.error(
          "Não foi possível identificar a assinatura deste pagamento. Atualize a lista e tente novamente.",
        );
        return;
      }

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
          toast.error("Sessão expirada. Faça login novamente.");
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
          : "Não foi possível confirmar o pagamento.",
      );
    }
  };

  return (
    <>
      <ListPanel
        ariaLabel="Pagamentos"
        title="Lista de pagamentos"
        description="Gerencie pagamentos e confirmações."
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
              onChange={handleStatusFiltroChange}
            />

            <FilterSelect
              ariaLabel="Filtrar pagamentos por mês"
              className="w-full xl:w-44"
              value={mesFiltro}
              options={monthFilterOptions}
              onChange={handleMesFiltroChange}
            />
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
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-[42rem] table-fixed text-left md:min-w-[56rem] xl:min-w-full">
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
                  Referência
                </th>
                <th className="hidden w-[11%] px-4 py-3 font-semibold xl:table-cell">
                  Método
                </th>
                <th className="w-[28%] px-3 py-3 font-semibold sm:w-[18%] sm:px-4 md:w-[14%] xl:w-[12%]">
                  Status
                </th>
                <th className="w-[14%] px-2 py-3 text-right font-semibold sm:w-[12%] sm:px-4 md:w-[8%]">
                  Ações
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
                    readOnly={isReadOnlyVisitor}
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
          onClose={fecharVisualizacaoPagamento}
        />
      )}
    </>
  );
};
