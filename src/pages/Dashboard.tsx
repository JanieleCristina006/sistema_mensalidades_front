import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { Card } from "../components/Card";
import { Spinner } from "../components/Spnnier";
import type { RevenuePoint } from "../components/Chart";
import {
  PagamentosRecentes,
  type PagamentoRecente,
} from "../components/Payment";
import { getAuthToken } from "../utils/authToken";
import type { PaymentStatus } from "../types/pagamentos";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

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

type DashboardAssinatura = {
  client?: { id?: number | string | null; nome?: string | null } | null;
  client_id?: number | string | null;
  id: number;
  status?: string | null;
};

type DashboardPagamento = {
  assinatura_id?: number | string | null;
  assinaturaId?: number | string | null;
  cliente?: string | null;
  id: number;
  id_assinatura?: number | string | null;
  idAssinatura?: number | string | null;
  referencia?: string | null;
  status?: string | null;
  valor?: number | string | null;
};

type DashboardPlano = {
  id: number;
  status?: string | null;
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

const getMesAtual = () => getReferenciaAtual().slice(0, 2);

const normalizarReferenciaPagamento = (referencia?: string | null) => {
  const referenciaLimpa = String(referencia ?? "").trim();
  const referenciaComBarra = referenciaLimpa.match(/^(\d{1,2})\/(\d{4})$/);

  if (referenciaComBarra) {
    const [, mes, ano] = referenciaComBarra;

    return `${mes.padStart(2, "0")}/${ano}`;
  }

  const referenciaIso = referenciaLimpa.match(/^(\d{4})-(\d{2})/);

  if (referenciaIso) {
    const [, ano, mes] = referenciaIso;

    return `${mes}/${ano}`;
  }

  return referenciaLimpa;
};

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
  };
};

const getAssinaturaClienteId = (assinatura: DashboardAssinatura) =>
  Number(assinatura.client_id ?? assinatura.client?.id);

const getPagamentoAssinaturaId = (pagamento: DashboardPagamento) => {
  const assinaturaId =
    pagamento.assinatura_id ??
    pagamento.assinaturaId ??
    pagamento.id_assinatura ??
    pagamento.idAssinatura;

  const id = Number(assinaturaId);

  return Number.isFinite(id) ? id : null;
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
        fetch(`${API_URL}/clientes`, { headers }),
        fetch(`${API_URL}/assinaturas`, { headers }),
        fetch(`${API_URL}/pagamentos`, { headers }),
        fetch(`${API_URL}/planos`, { headers }),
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
      const clientesAtivosMaps = getClienteAtivoMaps(clientesParsed);

      setClientes(clientesParsed);
      setAssinaturas(
        (assinaturasData as DashboardAssinatura[]).filter((assinatura) =>
          clientesAtivosMaps.clientesAtivosIds.has(
            getAssinaturaClienteId(assinatura),
          ),
        ),
      );
      setPagamentos(
        (pagamentosData as DashboardPagamento[]).filter((pagamento) => {
          const assinaturaId = getPagamentoAssinaturaId(pagamento);

          if (assinaturaId) {
            return clientesAtivosMaps.assinaturasAtivas.has(assinaturaId);
          }

          return clientesAtivosMaps.clientesAtivos.has(
            normalizarChaveCliente(String(pagamento.cliente ?? "")),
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
      (cliente) => cliente.status === "ACTIVE",
    ).length;
    const assinaturasAtivas = assinaturas.filter(
      (assinatura) => assinatura.status === "ACTIVE",
    ).length;
    const assinaturasPendentes = assinaturas.filter(
      (assinatura) => assinatura.status === "PENDING",
    ).length;
    const planosAtivos = planos.filter(
      (plano) => plano.status === "ACTIVE",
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
        normalizarReferenciaPagamento(pagamento.referencia) === referenciaAtual,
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
            normalizarReferenciaPagamento(pagamento.referencia) ===
              referenciaAtual,
        )
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 10)
        .map((pagamento) => ({
          cliente: String(pagamento.cliente ?? "-"),
          id: Number(pagamento.id),
          referencia: normalizarReferenciaPagamento(pagamento.referencia) || "-",
          status: normalizarStatusPagamento(pagamento.status),
          to: `/pagamentos?status=PAID&mes=${mesAtual}&pagamento=${Number(
            pagamento.id,
          )}`,
          valor: normalizarValor(pagamento.valor),
        }))
      );
    },
    [pagamentos],
  );

  const loadingValue = isLoading ? (
    <Spinner color="#FFFFFF" size={24} stroke={4} />
  ) : undefined;

  return (
    <div className="min-w-0 space-y-4 p-3 sm:p-4 2xl:p-6">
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
