import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "react-toastify";

import { AssinaturaTableRow } from "../components/tables/AssinaturaTableRow";
import { CancelarAssinaturaModal } from "../components/CancelarAssinaturaModal";
import { ConfirmarPagamentoAssinaturaModal } from "../components/ConfirmarPagamentoAssinaturaModal";
import { ListPanel } from "../components/ui/ListPanel";
import { NovaAssinaturaModal } from "../components/NovaAssinaturaModal";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { SearchInput } from "../components/ui/SearchInput";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { TableLoadingRow } from "../components/ui/TableLoadingRow";
import { VisualizarAssinaturaModal } from "../components/VisualizarAssinaturaModal";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import { getAuthToken } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";
import type {
  Assinatura,
  ClienteAssinatura,
  ConfirmacaoPagamentoAssinatura,
  PlanoAssinatura,
} from "../types/assinaturas";

const diasEmMs = 24 * 60 * 60 * 1000;
const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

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

export const Assinaturas = () => {
  const [assinaturas, setAssinaturas] = useState<Assinatura[]>([]);
  const [clientesAssinatura, setClientesAssinatura] = useState<
    ClienteAssinatura[]
  >([]);
  const [planosAssinatura, setPlanosAssinatura] = useState<
    PlanoAssinatura[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busca, setBusca] = useState("");

  const [modalNovaAssinatura, setModalNovaAssinatura] = useState(false);

  const [assinaturaVisualizando, setAssinaturaVisualizando] =
    useState<Assinatura | null>(null);

  const [assinaturaCancelando, setAssinaturaCancelando] =
    useState<Assinatura | null>(null);

  const [assinaturaConfirmandoPagamento, setAssinaturaConfirmandoPagamento] =
    useState<Assinatura | null>(null);

  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number>();

  const buscarAssinaturas = async () => {
    try {
      setIsLoading(true);

      const token = getAuthToken();

      if (!token) {
        toast.error("Sessao expirada. Faca login novamente.");
        return;
      }

      const response = await fetch(`${API_URL}/assinaturas`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        const message = getApiErrorMessage(data, "Erro ao buscar assinaturas");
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

      if (!Array.isArray(data)) {
        throw new Error("Resposta invalida ao buscar assinaturas");
      }

      setAssinaturas(data as Assinatura[]);
    } catch (error) {
      console.error(error);
      toast.error("Nao foi possivel carregar as assinaturas.");
    } finally {
      setIsLoading(false);
    }
  };

  const buscarOpcoesNovaAssinatura = async () => {
    try {
      const token = getAuthToken();

      if (!token) {
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [clientesResponse, planosResponse] = await Promise.all([
        fetch(`${API_URL}/clientes`, { headers }),
        fetch(`${API_URL}/planos`, { headers }),
      ]);

      const [clientesBody, planosBody] = await Promise.all([
        clientesResponse.text(),
        planosResponse.text(),
      ]);

      const clientesData = clientesBody
        ? parseApiResponse(clientesBody)
        : null;
      const planosData = planosBody ? parseApiResponse(planosBody) : null;

      if (!clientesResponse.ok) {
        throw new Error(
          getApiErrorMessage(clientesData, "Erro ao buscar clientes"),
        );
      }

      if (!planosResponse.ok) {
        throw new Error(getApiErrorMessage(planosData, "Erro ao buscar planos"));
      }

      if (!Array.isArray(clientesData) || !Array.isArray(planosData)) {
        throw new Error("Resposta invalida ao buscar clientes e planos");
      }

      setClientesAssinatura(
        clientesData.map((cliente) => ({
          cpf: String(cliente.cpf ?? ""),
          email: String(cliente.email ?? ""),
          id: Number(cliente.id),
          nome: String(cliente.nome ?? ""),
        })),
      );

      setPlanosAssinatura(
        planosData.map((plano) => ({
          id: Number(plano.id),
          nome: String(plano.nome ?? ""),
          preco: plano.preco ?? 0,
        })),
      );
    } catch (error) {
      console.error(error);
      toast.error("Nao foi possivel carregar clientes e planos.");
    }
  };

  useEffect(() => {
    buscarAssinaturas();
    buscarOpcoesNovaAssinatura();
  }, []);

  const assinaturasFiltradas = useMemo(() => {
    const termo = busca.toLowerCase();

    return assinaturas.filter((assinatura) => {
      const clienteNome = assinatura.client?.nome ?? "";
      const planoNome = assinatura.plano?.nome ?? "";

      return (
        clienteNome.toLowerCase().includes(termo) ||
        planoNome.toLowerCase().includes(termo) ||
        String(assinatura.id).includes(busca)
      );
    });
  }, [assinaturas, busca]);

  const {
    itensPaginados: assinaturasPaginadas,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(assinaturasFiltradas);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, closeMenu, setPaginaAtual]);

  const abrirNovaAssinatura = () => {
    closeMenu();
    setModalNovaAssinatura(true);
  };

  const abrirVisualizacao = (assinatura: Assinatura) => {
    closeMenu();
    setAssinaturaVisualizando(assinatura);
  };

  const abrirCancelamento = (assinatura: Assinatura) => {
    closeMenu();
    setAssinaturaCancelando(assinatura);
  };

  const abrirConfirmacaoPagamento = (assinatura: Assinatura) => {
    closeMenu();
    setAssinaturaConfirmandoPagamento(assinatura);
  };

  const adicionarAssinatura = async (clienteId: number, planoId: number) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Sessao expirada. Faca login novamente.");
        throw new Error("Sessao expirada");
      }

      const response = await fetch(`${API_URL}/clientes/${clienteId}/assinaturas`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_plano: planoId,
        }),
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        const message = getApiErrorMessage(data, "Erro ao criar assinatura");
        const authErrorMessage = message.toLowerCase();

        if (
          response.status === 401 ||
          response.status === 403 ||
          authErrorMessage.includes("access token") ||
          authErrorMessage.includes("refresh token")
        ) {
          toast.error("Sessao expirada. Faca login novamente.");
          throw new Error("Sessao expirada");
        }

        throw new Error(message);
      }

      toast.success("Assinatura criada com sucesso!");
      setPaginaAtual(1);
      await buscarAssinaturas();
    } catch (error) {
      console.error(error);
      const message =
        error instanceof Error
          ? error.message
          : "Nao foi possivel criar a assinatura.";

      if (message !== "Sessao expirada") {
        toast.error(message);
      }

      throw error;
    }
  };

  const confirmarPagamento = async (
    assinaturaId: number,
    dados: ConfirmacaoPagamentoAssinatura,
  ) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Sessao expirada. Faca login novamente.");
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
          body: JSON.stringify(dados),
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

      const agora = new Date();

      setAssinaturas((assinaturasAtuais) =>
        assinaturasAtuais.map((assinatura) =>
          assinatura.id === assinaturaId
            ? {
                ...assinatura,
                atualizado_em: agora.toISOString(),
                data_ultimo_pagamento: agora.toISOString(),
                proximo_vencimento: adicionarDias(agora, 30),
                status: "ACTIVE",
              }
            : assinatura,
        ),
      );

      toast.success("Pagamento confirmado com sucesso!");
      setAssinaturaConfirmandoPagamento(null);
      await buscarAssinaturas();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Nao foi possivel confirmar o pagamento.",
      );
    }
  };

  const cancelarAssinatura = (assinaturaId: number) => {
    if (!ensureCanMutate()) return;

    setAssinaturas((assinaturasAtuais) =>
      assinaturasAtuais.map((assinatura) =>
        assinatura.id === assinaturaId
          ? {
              ...assinatura,
              atualizado_em: new Date().toISOString(),
              proximo_vencimento: null,
              status: "CANCELLED",
            }
          : assinatura,
      ),
    );

    setAssinaturaCancelando(null);
  };

  return (
    <>
      <ListPanel
        ariaLabel="Assinaturas"
        title="Lista de assinaturas"
        description="Gerencie assinaturas, pagamentos e vencimentos."
        toolbar={
          <>
            <SearchInput
              placeholder="Buscar assinatura..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />

            <PrimaryButton icon={Plus} onClick={abrirNovaAssinatura}>
              Nova assinatura
            </PrimaryButton>
          </>
        }
        footer={
          <PaginatedFooter
            itemLabel="assinaturas"
            paginaAtual={paginaAtual}
            primeiroItem={primeiroItem}
            setPaginaAtual={setPaginaAtual}
            totalItens={assinaturasFiltradas.length}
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
                <th className="w-[58%] px-3 py-3 font-semibold sm:w-[30%] sm:px-4">
                  Cliente
                </th>
                <th className="hidden px-4 py-3 font-semibold sm:table-cell">
                  Plano
                </th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Ultimo pagamento
                </th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">
                  Proximo vencimento
                </th>
                <th className="w-[28%] px-3 py-3 font-semibold sm:w-[16%] sm:px-4">
                  Status
                </th>
                <th className="w-[14%] px-2 py-3 text-right font-semibold sm:w-[12%] sm:px-4">
                  Acoes
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-(--color-border)">
              {isLoading ? (
                <TableLoadingRow colSpan={6} />
              ) : assinaturasPaginadas.length > 0 ? (
                assinaturasPaginadas.map((assinatura) => (
                  <AssinaturaTableRow
                    key={assinatura.id}
                    assinatura={assinatura}
                    isMenuOpen={openId === assinatura.id}
                    onToggleMenu={() => toggleMenu(assinatura.id)}
                    onVisualizar={abrirVisualizacao}
                    onConfirmarPagamento={abrirConfirmacaoPagamento}
                    onCancelar={abrirCancelamento}
                  />
                ))
              ) : (
                <TableEmptyRow
                  colSpan={6}
                  message="Nenhuma assinatura encontrada."
                />
              )}
            </tbody>
          </table>
        </div>
      </ListPanel>

      {modalNovaAssinatura && (
        <NovaAssinaturaModal
          clientes={clientesAssinatura}
          planos={planosAssinatura}
          onClose={() => setModalNovaAssinatura(false)}
          onSalvar={adicionarAssinatura}
        />
      )}

      {assinaturaVisualizando && (
        <VisualizarAssinaturaModal
          assinatura={assinaturaVisualizando}
          onClose={() => setAssinaturaVisualizando(null)}
        />
      )}

      {assinaturaConfirmandoPagamento && (
        <ConfirmarPagamentoAssinaturaModal
          assinatura={assinaturaConfirmandoPagamento}
          onClose={() => setAssinaturaConfirmandoPagamento(null)}
          onConfirmar={confirmarPagamento}
        />
      )}

      {assinaturaCancelando && (
        <CancelarAssinaturaModal
          assinatura={assinaturaCancelando}
          onClose={() => setAssinaturaCancelando(null)}
          onConfirmar={cancelarAssinatura}
        />
      )}
    </>
  );
};
