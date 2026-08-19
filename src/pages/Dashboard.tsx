import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { toast } from "react-toastify";

import { Card } from "../components/Card";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { Spinner } from "../components/Spnnier";
import type { RevenuePoint } from "../components/Chart";
import {
  PagamentosRecentes,
  type PagamentoRecente,
} from "../components/Payment";
import { API_URL } from "../config/api";
import { getAuthToken } from "../utils/authToken";
import { criarPdfTexto, type PdfBlock } from "../utils/pdf";
import { normalizarStatusPagamento } from "../utils/statusPagamento";

const Grafico = lazy(() =>
  import("../components/Chart").then((module) => ({
    default: module.Grafico,
  })),
);

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

type DashboardCliente = {
  assinaturas?: { id?: number | string | null }[] | null;
  id: number;
  nome?: string | null;
  status?: string | null;
};

type DashboardPessoaResumo = {
  id?: number | string | null;
  nome?: string | null;
};

type DashboardAssinatura = {
  client?: DashboardPessoaResumo | null;
  client_id?: number | string | null;
  cliente?: DashboardPessoaResumo | null;
  cliente_id?: number | string | null;
  id: number;
  status?: string | null;
};

type DashboardPagamento = {
  assinatura?: { id?: number | string | null } | null;
  assinatura_id?: number | string | null;
  assinaturaId?: number | string | null;
  cliente?: string | DashboardPessoaResumo | null;
  cliente_nome?: string | null;
  clienteNome?: string | null;
  client?: DashboardPessoaResumo | null;
  confirmado_em?: string | null;
  confirmadoEm?: string | null;
  data_pagamento?: string | null;
  dataPagamento?: string | null;
  id: number;
  id_assinatura?: number | string | null;
  idAssinatura?: number | string | null;
  pago_em?: string | null;
  pagoEm?: string | null;
  plano?: string | { nome?: string | null } | null;
  plano_nome?: string | null;
  planoNome?: string | null;
  referencia?: string | null;
  referencia_ano?: number | string | null;
  referenciaAno?: number | string | null;
  referencia_mes?: number | string | null;
  referenciaMes?: number | string | null;
  status?: string | null;
  valor?: number | string | null;
};

type DashboardPlano = {
  id: number;
  status?: string | null;
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const integerFormatter = new Intl.NumberFormat("pt-BR");

const ChartFallback = () => (
  <section className="flex min-h-[20rem] min-w-0 items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface) p-4 text-sm font-semibold text-(--color-text-secondary) shadow-sm xl:h-96 2xl:h-[28rem]">
    <Spinner />
  </section>
);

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

const normalizarTextoStatus = (status?: string | null) =>
  String(status ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");

const isStatusAtivo = (status?: string | null) =>
  ["ACTIVE", "ATIVO", "ATIVA"].includes(normalizarTextoStatus(status));

const isStatusPendente = (status?: string | null) =>
  ["PENDING", "PENDENTE", "AGUARDANDO"].includes(
    normalizarTextoStatus(status),
  );

const normalizarValor = (valor?: number | string | null) => {
  const valorTexto = String(valor ?? 0).trim();
  const valorSemMoeda = valorTexto.replace(/[^\d,.-]/g, "");
  const valorDecimal = valorSemMoeda.includes(",")
    ? valorSemMoeda.replace(/\./g, "").replace(",", ".")
    : valorSemMoeda;
  const valorNormalizado = Number(valorDecimal);

  return Number.isFinite(valorNormalizado) ? valorNormalizado : 0;
};

const getReferenciaAtual = () => {
  const hoje = new Date();

  return `${String(hoje.getMonth() + 1).padStart(
    2,
    "0",
  )}/${hoje.getFullYear()}`;
};

const getMesAtual = () => getReferenciaAtual().slice(0, 2);

const normalizarReferenciaPagamento = (referencia?: string | null) => {
  const referenciaLimpa = String(referencia ?? "").trim();
  const referenciaComBarra = referenciaLimpa.match(/^(\d{1,2})\/(\d{4})$/);

  if (referenciaComBarra) {
    const [, mes, ano] = referenciaComBarra;

    return `${mes.padStart(2, "0")}/${ano}`;
  }

  const referenciaIso = referenciaLimpa.match(/^(\d{4})-(\d{1,2})/);

  if (referenciaIso) {
    const [, ano, mes] = referenciaIso;

    return `${mes.padStart(2, "0")}/${ano}`;
  }

  return referenciaLimpa;
};

const normalizarReferenciaPartes = (
  mes?: number | string | null,
  ano?: number | string | null,
) => {
  const mesNumero = Number(mes);
  const anoTexto = String(ano ?? "").trim();

  if (
    !Number.isInteger(mesNumero) ||
    mesNumero < 1 ||
    mesNumero > 12 ||
    !/^\d{4}$/.test(anoTexto)
  ) {
    return null;
  }

  return `${String(mesNumero).padStart(2, "0")}/${anoTexto}`;
};

const normalizarReferenciaData = (data?: string | null) => {
  const dataLimpa = String(data ?? "").trim();

  if (!dataLimpa) {
    return null;
  }

  const dataIso = dataLimpa.match(/^(\d{4})-(\d{1,2})/);

  if (dataIso) {
    const [, ano, mes] = dataIso;

    return `${mes.padStart(2, "0")}/${ano}`;
  }

  const dataBr = dataLimpa.match(/^\d{1,2}\/(\d{1,2})\/(\d{4})/);

  if (dataBr) {
    const [, mes, ano] = dataBr;

    return `${mes.padStart(2, "0")}/${ano}`;
  }

  const dataParseada = new Date(dataLimpa);

  if (Number.isNaN(dataParseada.getTime())) {
    return null;
  }

  return `${String(dataParseada.getMonth() + 1).padStart(
    2,
    "0",
  )}/${dataParseada.getFullYear()}`;
};

const getDataPagamento = (pagamento: DashboardPagamento) =>
  pagamento.data_pagamento ??
  pagamento.dataPagamento ??
  pagamento.pago_em ??
  pagamento.pagoEm ??
  pagamento.confirmado_em ??
  pagamento.confirmadoEm ??
  null;

const getReferenciaCompetenciaPagamento = (pagamento: DashboardPagamento) =>
  normalizarReferenciaPartes(
    pagamento.referencia_mes ?? pagamento.referenciaMes,
    pagamento.referencia_ano ?? pagamento.referenciaAno,
  ) ?? normalizarReferenciaPagamento(pagamento.referencia);

const getReferenciaReceitaPagamento = (pagamento: DashboardPagamento) =>
  normalizarReferenciaData(getDataPagamento(pagamento)) ??
  getReferenciaCompetenciaPagamento(pagamento);

const getPesoPagamentoConfirmado = (pagamento: DashboardPagamento) => {
  const dataPagamento = Date.parse(String(getDataPagamento(pagamento) ?? ""));

  return Number.isNaN(dataPagamento) ? Number(pagamento.id) : dataPagamento;
};

const ordenarPagamentosConfirmados = (
  pagamentoA: DashboardPagamento,
  pagamentoB: DashboardPagamento,
) =>
  getPesoPagamentoConfirmado(pagamentoB) -
    getPesoPagamentoConfirmado(pagamentoA) ||
  Number(pagamentoB.id) - Number(pagamentoA.id);

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const formatarDataRelatorio = (data?: string | null) => {
  const dataTexto = String(data ?? "").trim();

  if (!dataTexto) {
    return "-";
  }

  const dataParseada = new Date(dataTexto);

  return Number.isNaN(dataParseada.getTime())
    ? dataTexto
    : dateTimeFormatter.format(dataParseada);
};

type PdfTextBlock = Extract<PdfBlock, { type: "text" }>;

const criarTextoPdf = (
  text: string,
  options: Omit<PdfTextBlock, "text" | "type"> = {},
): PdfBlock => ({
  ...options,
  text,
  type: "text",
});

const criarSeparadorPdf = (): PdfBlock => ({ type: "separator" });

const normalizarChaveCliente = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

const getClienteAtivoMaps = (clientes: DashboardCliente[]) => {
  const assinaturasAtivas = new Set<number>();
  const clientesAtivos = new Set<string>();
  const clientesAtivosIds = new Set<number>();

  clientes.forEach((cliente) => {
    const clienteAtivo = String(cliente.status ?? "").toUpperCase() === "ACTIVE";
    const clienteId = Number(cliente.id);
    const clienteNome = String(cliente.nome ?? "").trim();

    if (!clienteAtivo) {
      return;
    }

    if (Number.isFinite(clienteId)) {
      clientesAtivosIds.add(clienteId);
    }

    if (clienteNome) {
      clientesAtivos.add(normalizarChaveCliente(clienteNome));
    }

    cliente.assinaturas?.forEach((assinatura) => {
      const assinaturaId = Number(assinatura.id);

      if (Number.isFinite(assinaturaId)) {
        assinaturasAtivas.add(assinaturaId);
      }
    });
  });

  return {
    assinaturasAtivas,
    clientesAtivos,
    clientesAtivosIds,
    possuiClientes: clientes.length > 0,
  };
};

const getAssinaturaClienteId = (assinatura: DashboardAssinatura) =>
  Number(
    assinatura.client_id ??
      assinatura.cliente_id ??
      assinatura.client?.id ??
      assinatura.cliente?.id,
  );

const getPagamentoAssinaturaId = (pagamento: DashboardPagamento) => {
  const assinaturaId =
    pagamento.assinatura_id ??
    pagamento.assinaturaId ??
    pagamento.id_assinatura ??
    pagamento.idAssinatura ??
    pagamento.assinatura?.id;

  const id = Number(assinaturaId);

  return Number.isFinite(id) ? id : null;
};

const getPagamentoClienteNome = (pagamento: DashboardPagamento) => {
  if (typeof pagamento.cliente === "string") {
    return pagamento.cliente.trim();
  }

  return String(
    pagamento.cliente?.nome ??
      pagamento.cliente_nome ??
      pagamento.clienteNome ??
      pagamento.client?.nome ??
      "",
  ).trim();
};

const getPagamentoPlanoNome = (pagamento: DashboardPagamento) => {
  if (typeof pagamento.plano === "string") {
    return pagamento.plano.trim();
  }

  return String(
    pagamento.plano?.nome ?? pagamento.plano_nome ?? pagamento.planoNome ?? "",
  ).trim();
};

const formatarMes = (data: Date) =>
  new Intl.DateTimeFormat("pt-BR", { month: "short" })
    .format(data)
    .replace(".", "");

const criarReceitaPorMes = (
  pagamentos: DashboardPagamento[],
): RevenuePoint[] => {
  const receitaPorReferencia = new Map<string, number>();

  pagamentos.forEach((pagamento) => {
    if (normalizarStatusPagamento(pagamento.status) !== "PAID") {
      return;
    }

    const referencia = getReferenciaReceitaPagamento(pagamento);

    if (!referencia) {
      return;
    }

    receitaPorReferencia.set(
      referencia,
      (receitaPorReferencia.get(referencia) ?? 0) +
        normalizarValor(pagamento.valor),
    );
  });

  const hoje = new Date();

  return Array.from({ length: 12 }, (_, index) => {
    const data = new Date(hoje.getFullYear(), hoje.getMonth() - 11 + index, 1);
    const referencia = `${String(data.getMonth() + 1).padStart(
      2,
      "0",
    )}/${data.getFullYear()}`;

    return {
      month: formatarMes(data),
      revenue: receitaPorReferencia.get(referencia) ?? 0,
    };
  });
};

export const Dashboard = () => {
  const [assinaturas, setAssinaturas] = useState<DashboardAssinatura[]>([]);
  const [clientes, setClientes] = useState<DashboardCliente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagamentos, setPagamentos] = useState<DashboardPagamento[]>([]);
  const [planos, setPlanos] = useState<DashboardPlano[]>([]);

  const carregarDashboard = async () => {
    try {
      setIsLoading(true);

      const token = getAuthToken();

      if (!token) {
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [
        clientesResponse,
        assinaturasResponse,
        pagamentosResponse,
        planosResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/clientes`, { cache: "no-store", headers }),
        fetch(`${API_URL}/assinaturas`, { cache: "no-store", headers }),
        fetch(`${API_URL}/pagamentos`, { cache: "no-store", headers }),
        fetch(`${API_URL}/planos`, { cache: "no-store", headers }),
      ]);

      const [clientesBody, assinaturasBody, pagamentosBody, planosBody] =
        await Promise.all([
          clientesResponse.text(),
          assinaturasResponse.text(),
          pagamentosResponse.text(),
          planosResponse.text(),
        ]);

      const clientesData = clientesBody
        ? parseApiResponse(clientesBody)
        : [];
      const assinaturasData = assinaturasBody
        ? parseApiResponse(assinaturasBody)
        : [];
      const pagamentosData = pagamentosBody
        ? parseApiResponse(pagamentosBody)
        : [];
      const planosData = planosBody ? parseApiResponse(planosBody) : [];

      if (!clientesResponse.ok) {
        throw new Error(
          getApiErrorMessage(clientesData, "Erro ao buscar clientes"),
        );
      }

      if (!assinaturasResponse.ok) {
        throw new Error(
          getApiErrorMessage(assinaturasData, "Erro ao buscar assinaturas"),
        );
      }

      if (!pagamentosResponse.ok) {
        throw new Error(
          getApiErrorMessage(pagamentosData, "Erro ao buscar pagamentos"),
        );
      }

      if (!planosResponse.ok) {
        throw new Error(
          getApiErrorMessage(planosData, "Erro ao buscar planos"),
        );
      }

      if (
        !Array.isArray(clientesData) ||
        !Array.isArray(assinaturasData) ||
        !Array.isArray(pagamentosData) ||
        !Array.isArray(planosData)
      ) {
        throw new Error("Resposta inválida ao buscar dados do dashboard");
      }

      const clientesParsed = clientesData as DashboardCliente[];
      const assinaturasParsed = assinaturasData as DashboardAssinatura[];
      const clientesAtivosMaps = getClienteAtivoMaps(clientesParsed);
      const assinaturasVisiveis = assinaturasParsed.filter((assinatura) => {
        const clienteId = getAssinaturaClienteId(assinatura);

        if (
          !clientesAtivosMaps.possuiClientes ||
          !Number.isFinite(clienteId)
        ) {
          return true;
        }

        return clientesAtivosMaps.clientesAtivosIds.has(clienteId);
      });
      const assinaturasVisiveisIds = new Set(
        assinaturasVisiveis
          .map((assinatura) => Number(assinatura.id))
          .filter((assinaturaId) => Number.isFinite(assinaturaId)),
      );

      setClientes(clientesParsed);
      setAssinaturas(assinaturasVisiveis);
      setPagamentos(
        (pagamentosData as DashboardPagamento[]).filter((pagamento) => {
          const assinaturaId = getPagamentoAssinaturaId(pagamento);

          if (assinaturaId !== null) {
            return (
              assinaturasVisiveisIds.has(assinaturaId) ||
              clientesAtivosMaps.assinaturasAtivas.has(assinaturaId)
            );
          }

          return (
            !clientesAtivosMaps.possuiClientes ||
            clientesAtivosMaps.clientesAtivos.has(
              normalizarChaveCliente(getPagamentoClienteNome(pagamento)),
            )
          );
        }),
      );
      setPlanos(planosData as DashboardPlano[]);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar o dashboard.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    carregarDashboard();
  }, []);

  const metricas = useMemo(() => {
    const referenciaAtual = getReferenciaAtual();
    const clientesAtivos = clientes.filter(
      (cliente) => isStatusAtivo(cliente.status),
    ).length;
    const assinaturasAtivas = assinaturas.filter(
      (assinatura) => isStatusAtivo(assinatura.status),
    ).length;
    const assinaturasPendentes = assinaturas.filter(
      (assinatura) => isStatusPendente(assinatura.status),
    ).length;
    const planosAtivos = planos.filter(
      (plano) => isStatusAtivo(plano.status),
    ).length;
    const pagamentosPendentes = pagamentos.filter(
      (pagamento) => normalizarStatusPagamento(pagamento.status) === "PENDING",
    ).length;
    const pagamentosFalhos = pagamentos.filter(
      (pagamento) => normalizarStatusPagamento(pagamento.status) === "FAILED",
    ).length;
    const pagamentosMes = pagamentos.filter(
      (pagamento) =>
        normalizarStatusPagamento(pagamento.status) === "PAID" &&
        getReferenciaReceitaPagamento(pagamento) === referenciaAtual,
    );
    const receitaMensal = pagamentosMes.reduce(
      (total, pagamento) => total + normalizarValor(pagamento.valor),
      0,
    );

    return {
      assinaturasAtivas,
      assinaturasPendentes,
      clientesAtivos,
      pagamentosFalhos,
      pagamentosMes: pagamentosMes.length,
      pagamentosPendentes,
      planosAtivos,
      receitaMensal,
      totalClientes: clientes.length,
      totalPlanos: planos.length,
    };
  }, [assinaturas, clientes, pagamentos, planos]);

  const receitaPorMes = useMemo(
    () => criarReceitaPorMes(pagamentos),
    [pagamentos],
  );

  const pagamentosRecentes = useMemo<PagamentoRecente[]>(
    () => {
      const referenciaAtual = getReferenciaAtual();
      const mesAtual = getMesAtual();

      return (
        [...pagamentos]
          .filter(
            (pagamento) =>
              normalizarStatusPagamento(pagamento.status) === "PAID" &&
              getReferenciaReceitaPagamento(pagamento) === referenciaAtual,
          )
          .sort(ordenarPagamentosConfirmados)
          .slice(0, 10)
          .map((pagamento) => {
            const referencia =
              getReferenciaCompetenciaPagamento(pagamento) || "-";
            const mesFiltro = referencia.slice(0, 2) || mesAtual;

            return {
              cliente: getPagamentoClienteNome(pagamento) || "-",
              id: Number(pagamento.id),
              referencia,
              status: normalizarStatusPagamento(pagamento.status),
              to: `/pagamentos?status=PAID&mes=${mesFiltro}&pagamento=${Number(
                pagamento.id,
              )}`,
              valor: normalizarValor(pagamento.valor),
            };
          })
      );
    },
    [pagamentos],
  );

  const baixarRelatorio = () => {
    const referenciaAtual = getReferenciaAtual();
    const pagamentosConfirmadosMes = [...pagamentos]
      .filter(
        (pagamento) =>
          normalizarStatusPagamento(pagamento.status) === "PAID" &&
          getReferenciaReceitaPagamento(pagamento) === referenciaAtual,
      )
      .sort(ordenarPagamentosConfirmados);
    const resumo = [
      ["Total de clientes", integerFormatter.format(metricas.totalClientes)],
      ["Clientes ativos", integerFormatter.format(metricas.clientesAtivos)],
      ["Planos ativos", integerFormatter.format(metricas.planosAtivos)],
      ["Total de planos", integerFormatter.format(metricas.totalPlanos)],
      ["Assinaturas ativas", integerFormatter.format(metricas.assinaturasAtivas)],
      [
        "Assinaturas pendentes",
        integerFormatter.format(metricas.assinaturasPendentes),
      ],
      [
        "Pagamentos pendentes",
        integerFormatter.format(metricas.pagamentosPendentes),
      ],
      ["Pagamentos falhos", integerFormatter.format(metricas.pagamentosFalhos)],
      ["Pagamentos pagos no mes", integerFormatter.format(metricas.pagamentosMes)],
      ["Receita do mes", currencyFormatter.format(metricas.receitaMensal)],
    ];
    const blocks: PdfBlock[] = [
      criarTextoPdf("Relatorio do dashboard", {
        font: "bold",
        size: 18,
        spacing: 25,
      }),
      criarTextoPdf(`Gerado em: ${dateTimeFormatter.format(new Date())}`, {
        size: 10,
      }),
      criarTextoPdf(`Receita referente a: ${referenciaAtual}`, {
        size: 10,
      }),
      criarSeparadorPdf(),
      criarTextoPdf("Resumo", {
        font: "bold",
        size: 13,
        spacing: 19,
      }),
      ...resumo.map(
        ([label, value]): PdfBlock =>
          criarTextoPdf(`${label}: ${value}`, {
          size: 10,
          spacing: 14,
          }),
      ),
      criarSeparadorPdf(),
      criarTextoPdf("Receita mensal", {
        font: "bold",
        size: 13,
        spacing: 19,
      }),
      ...receitaPorMes.map(
        (item): PdfBlock =>
          criarTextoPdf(`${item.month}: ${currencyFormatter.format(item.revenue)}`, {
          size: 10,
          spacing: 14,
          }),
      ),
      criarSeparadorPdf(),
      criarTextoPdf("Pagamentos confirmados no mes", {
        font: "bold",
        size: 13,
        spacing: 19,
      }),
      ...(pagamentosConfirmadosMes.length > 0
        ? pagamentosConfirmadosMes.flatMap((pagamento): PdfBlock[] => [
            criarTextoPdf(
              `#${Number(pagamento.id)} - ${
                getPagamentoClienteNome(pagamento) || "-"
              } - ${currencyFormatter.format(
                normalizarValor(pagamento.valor),
              )}`,
              {
              font: "bold",
              size: 10,
              spacing: 15,
              },
            ),
            criarTextoPdf(
              `Plano: ${getPagamentoPlanoNome(pagamento) || "-"} | Referencia: ${
                getReferenciaCompetenciaPagamento(pagamento) || "-"
              }`,
              {
              size: 9,
              spacing: 13,
              },
            ),
            criarTextoPdf(
              `Data: ${formatarDataRelatorio(
                getDataPagamento(pagamento),
              )} | Status: ${normalizarStatusPagamento(pagamento.status)}`,
              {
              size: 9,
              spacing: 16,
              },
            ),
          ])
        : [
            criarTextoPdf("Nenhum pagamento confirmado neste mes.", {
              size: 10,
            }),
          ]),
    ];
    const blob = criarPdfTexto(blocks);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `relatorio-dashboard-${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const loadingValue = isLoading ? (
    <Spinner color="#FFFFFF" size={24} stroke={4} />
  ) : undefined;

  return (
    <div className="min-w-0 space-y-4 p-3 sm:p-4 2xl:p-6">
      <div className="flex justify-end">
        <PrimaryButton
          icon={Download}
          disabled={isLoading}
          onClick={baixarRelatorio}
          className="w-full sm:w-auto"
        >
          Baixar relatório
        </PrimaryButton>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        <Card
          title="Total de clientes"
          value={loadingValue ?? integerFormatter.format(metricas.totalClientes)}
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.clientesAtivos)} ativos`
          }
          tone="primary"
          to="/clientes"
        />

        <Card
          title="Planos ativos"
          value={loadingValue ?? integerFormatter.format(metricas.planosAtivos)}
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.totalPlanos)} total`
          }
          tone="plans"
          to="/planos?status=ACTIVE"
        />

        <Card
          title="Assinaturas ativas"
          value={
            loadingValue ?? integerFormatter.format(metricas.assinaturasAtivas)
          }
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.assinaturasPendentes)} pend.`
          }
          tone="success"
          to="/assinaturas"
        />

        <Card
          title="Pagamentos pendentes"
          value={
            loadingValue ?? integerFormatter.format(metricas.pagamentosPendentes)
          }
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.pagamentosFalhos)} falhos`
          }
          tone="warning"
          to="/pagamentos?status=PENDING"
        />

        <Card
          title="Receita do mês"
          value={
            loadingValue ?? currencyFormatter.format(metricas.receitaMensal)
          }
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.pagamentosMes)} pagos`
          }
          tone="info"
          to={`/pagamentos?status=PAID&mes=${getMesAtual()}`}
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
        <Suspense fallback={<ChartFallback />}>
          <Grafico data={receitaPorMes} isLoading={isLoading} />
        </Suspense>
        <PagamentosRecentes
          pagamentos={pagamentosRecentes}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};
