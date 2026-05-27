import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { Card } from "../components/Card";
import { Grafico, type RevenuePoint } from "../components/Chart";
import {
  PagamentosRecentes,
  type PagamentoRecente,
} from "../components/Payment";
import { getAuthToken } from "../utils/authToken";
import type { PaymentStatus } from "../types/pagamentos";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

type DashboardCliente = {
  id: number;
  status?: string | null;
};

type DashboardAssinatura = {
  id: number;
  status?: string | null;
};

type DashboardPagamento = {
  cliente?: string | null;
  id: number;
  referencia?: string | null;
  status?: string | null;
  valor?: number | string | null;
};

const paymentStatuses: PaymentStatus[] = [
  "FAILED",
  "PAID",
  "PENDING",
  "REFUNDED",
];

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const integerFormatter = new Intl.NumberFormat("pt-BR");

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

const normalizarStatusPagamento = (status?: string | null): PaymentStatus => {
  const statusNormalizado = String(status ?? "").toUpperCase() as PaymentStatus;

  return paymentStatuses.includes(statusNormalizado)
    ? statusNormalizado
    : "PENDING";
};

const normalizarValor = (valor?: number | string | null) => {
  const valorNormalizado = Number(String(valor ?? 0).replace(",", "."));

  return Number.isFinite(valorNormalizado) ? valorNormalizado : 0;
};

const getReferenciaAtual = () => {
  const hoje = new Date();

  return `${String(hoje.getMonth() + 1).padStart(
    2,
    "0",
  )}/${hoje.getFullYear()}`;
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

    const referencia = String(pagamento.referencia ?? "");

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

  const carregarDashboard = async () => {
    try {
      setIsLoading(true);

      const token = getAuthToken();

      if (!token) {
        toast.error("Sessao expirada. Faca login novamente.");
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [clientesResponse, assinaturasResponse, pagamentosResponse] =
        await Promise.all([
          fetch(`${API_URL}/clientes`, { headers }),
          fetch(`${API_URL}/assinaturas`, { headers }),
          fetch(`${API_URL}/pagamentos`, { headers }),
        ]);

      const [clientesBody, assinaturasBody, pagamentosBody] =
        await Promise.all([
          clientesResponse.text(),
          assinaturasResponse.text(),
          pagamentosResponse.text(),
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

      if (
        !Array.isArray(clientesData) ||
        !Array.isArray(assinaturasData) ||
        !Array.isArray(pagamentosData)
      ) {
        throw new Error("Resposta invalida ao buscar dados do dashboard");
      }

      setClientes(clientesData as DashboardCliente[]);
      setAssinaturas(assinaturasData as DashboardAssinatura[]);
      setPagamentos(pagamentosData as DashboardPagamento[]);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Nao foi possivel carregar o dashboard.",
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
      (cliente) => cliente.status === "ACTIVE",
    ).length;
    const assinaturasAtivas = assinaturas.filter(
      (assinatura) => assinatura.status === "ACTIVE",
    ).length;
    const assinaturasPendentes = assinaturas.filter(
      (assinatura) => assinatura.status === "PENDING",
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
        pagamento.referencia === referenciaAtual,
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
      receitaMensal,
      totalClientes: clientes.length,
    };
  }, [assinaturas, clientes, pagamentos]);

  const receitaPorMes = useMemo(
    () => criarReceitaPorMes(pagamentos),
    [pagamentos],
  );

  const pagamentosRecentes = useMemo<PagamentoRecente[]>(
    () =>
      [...pagamentos]
        .filter(
          (pagamento) => normalizarStatusPagamento(pagamento.status) === "PAID",
        )
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 10)
        .map((pagamento) => ({
          cliente: String(pagamento.cliente ?? "-"),
          id: Number(pagamento.id),
          referencia: String(pagamento.referencia ?? "-"),
          status: normalizarStatusPagamento(pagamento.status),
          valor: normalizarValor(pagamento.valor),
        })),
    [pagamentos],
  );

  const loadingValue = isLoading ? "..." : undefined;

  return (
    <div className="min-w-0 space-y-4 p-3 sm:p-4 2xl:p-6">
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card
          title="Total de clientes"
          value={loadingValue ?? integerFormatter.format(metricas.totalClientes)}
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.clientesAtivos)} ativos`
          }
          tone="primary"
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
        />

        <Card
          title="Receita do mes"
          value={
            loadingValue ?? currencyFormatter.format(metricas.receitaMensal)
          }
          description={
            isLoading
              ? undefined
              : `${integerFormatter.format(metricas.pagamentosMes)} pagos`
          }
          tone="info"
        />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
        <Grafico data={receitaPorMes} isLoading={isLoading} />
        <PagamentosRecentes
          pagamentos={pagamentosRecentes}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
};
