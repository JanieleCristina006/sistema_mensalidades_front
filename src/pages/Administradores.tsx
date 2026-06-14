import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "react-toastify";

import { EditarAdministradorModal } from "../components/EditarAdministradorModal";
import { ExcluirAdministradorModal } from "../components/ExcluirAdministradorModal";
import { NovoAdministradorModal } from "../components/NovoAdministradorModal";
import { AdministradorTableRow } from "../components/tables/AdministradorTableRow";
import { ListPanel } from "../components/ui/ListPanel";
import { PaginatedFooter } from "../components/ui/PaginatedFooter";
import { PrimaryButton } from "../components/ui/PrimaryButton";
import { SearchInput } from "../components/ui/SearchInput";
import { TableEmptyRow } from "../components/ui/TableEmptyRow";
import { TableLoadingRow } from "../components/ui/TableLoadingRow";
import { VisualizarAdministradorModal } from "../components/VisualizarAdministradorModal";
import { usePagination } from "../hooks/usePagination";
import { useRowActionMenu } from "../hooks/useRowActionMenu";
import type {
  Administrador,
  AdministradorFormData,
} from "../types/administradores";
import { getAuthToken, isGuestUser } from "../utils/authToken";
import {
  READ_ONLY_VISITOR_MESSAGE,
  ensureCanMutate,
} from "../utils/guestAccess";

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

type ApiErrorResponse = {
  error?: string;
  message?: string;
};

type ApiAdministrador = {
  avatar?: string | null;
  criadoEm?: string | null;
  criado_em?: string | null;
  createdAt?: string | null;
  created_at?: string | null;
  email?: string | null;
  foto?: string | null;
  id?: number | string | null;
  imagem?: string | null;
  name?: string | null;
  nome?: string | null;
  role?: string | null;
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

const extrairAdministradores = (data: unknown) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (data && typeof data === "object" && !Array.isArray(data)) {
    const payload = data as {
      administradores?: unknown;
      admins?: unknown;
      data?: unknown;
    };

    if (Array.isArray(payload.data)) {
      return payload.data;
    }

    if (Array.isArray(payload.admins)) {
      return payload.admins;
    }

    if (Array.isArray(payload.administradores)) {
      return payload.administradores;
    }
  }

  return [];
};

const formatarData = (data?: string | null) => {
  if (!data) {
    return "-";
  }

  if (data.includes("/")) {
    return data;
  }

  const dataFormatada = new Date(data);

  if (Number.isNaN(dataFormatada.getTime())) {
    return data;
  }

  return new Intl.DateTimeFormat("pt-BR").format(dataFormatada);
};

const normalizarAdministrador = (
  admin: unknown,
  index: number,
): Administrador => {
  const administrador = admin as ApiAdministrador;
  const nome = String(administrador.nome ?? administrador.name ?? "-");
  const email = String(administrador.email ?? "-");

  return {
    avatar:
      administrador.avatar ??
      administrador.foto ??
      administrador.imagem ??
      null,
    criadoEm: formatarData(
      administrador.criadoEm ??
        administrador.criado_em ??
        administrador.createdAt ??
        administrador.created_at,
    ),
    email,
    id: administrador.id ?? `admin-${index}`,
    nome,
    role: administrador.role ?? null,
  };
};

const extrairAdministrador = (data: unknown) => {
  if (data && typeof data === "object" && !Array.isArray(data)) {
    const payload = data as {
      admin?: unknown;
      administrador?: unknown;
      data?: unknown;
      email?: unknown;
      id?: unknown;
      nome?: unknown;
    };

    const administrador =
      payload.data ?? payload.admin ?? payload.administrador;

    if (administrador && typeof administrador === "object") {
      return administrador;
    }

    if (payload.id || payload.email || payload.nome) {
      return data;
    }

    return null;
  }

  return null;
};

export const Administradores = () => {
  const isReadOnlyVisitor = isGuestUser();
  const [administradores, setAdministradores] = useState<Administrador[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [modalNovoAberto, setModalNovoAberto] = useState(false);
  const [adminVisualizando, setAdminVisualizando] =
    useState<Administrador | null>(null);
  const [adminEditando, setAdminEditando] =
    useState<Administrador | null>(null);
  const [adminExcluindo, setAdminExcluindo] =
    useState<Administrador | null>(null);
  const { closeMenu, openId, toggleMenu } = useRowActionMenu<number | string>();

  const buscarAdministradores = async () => {
    try {
      setIsLoading(true);

      const token = getAuthToken();

      if (!token) {
        toast.error("Sessão expirada. Faça login novamente.");
        setAdministradores([]);
        return;
      }

      const response = await fetch(`${API_URL}/admins`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : [];

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(data, "Erro ao buscar administradores"),
        );
      }

      setAdministradores(
        extrairAdministradores(data).map(normalizarAdministrador),
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar os administradores.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const administradoresFiltrados = useMemo(() => {
    const termo = busca.toLowerCase();

    return administradores.filter(
      (admin) =>
        admin.nome.toLowerCase().includes(termo) ||
        admin.email.toLowerCase().includes(termo),
    );
  }, [administradores, busca]);

  const {
    itensPaginados: administradoresPaginados,
    paginaAtual,
    primeiroItem,
    setPaginaAtual,
    totalPaginas,
    ultimoItem,
  } = usePagination(administradoresFiltrados);

  useEffect(() => {
    buscarAdministradores();
  }, []);

  useEffect(() => {
    setPaginaAtual(1);
    closeMenu();
  }, [busca, closeMenu, setPaginaAtual]);

  const abrirNovoAdministrador = () => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setModalNovoAberto(true);
  };

  const abrirVisualizacao = (admin: Administrador) => {
    closeMenu();
    setAdminVisualizando(admin);
  };

  const abrirEdicao = (admin: Administrador) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setAdminEditando(admin);
  };

  const abrirExclusao = (admin: Administrador) => {
    closeMenu();
    if (!ensureCanMutate()) return;

    setAdminExcluindo(admin);
  };

  const criarFormDataAdministrador = (dados: AdministradorFormData) => {
    const formData = new FormData();

    formData.append("nome", dados.nome);
    formData.append("email", dados.email);

    if (dados.senha) {
      formData.append("senha", dados.senha);
    }

    if (dados.avatar instanceof File) {
      formData.append("avatar", dados.avatar);
    }

    return formData;
  };

  const criarAdministrador = async (dados: AdministradorFormData) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(`${API_URL}/admins`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: criarFormDataAdministrador(dados),
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(data, "Erro ao criar administrador"),
        );
      }

      const administradorCriado = extrairAdministrador(data);

      if (administradorCriado) {
        setAdministradores((adminsAtuais) => [
          normalizarAdministrador(administradorCriado, Date.now()),
          ...adminsAtuais,
        ]);
      } else {
        await buscarAdministradores();
      }

      toast.success("Administrador criado com sucesso!");
      setModalNovoAberto(false);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível criar o administrador.",
      );
      throw error;
    }
  };

  const editarAdministrador = async (
    administradorId: Administrador["id"],
    dados: AdministradorFormData,
  ) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(`${API_URL}//admins/${administradorId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: criarFormDataAdministrador(dados),
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(data, "Erro ao atualizar administrador"),
        );
      }

      const administradorAtualizado = normalizarAdministrador(
        extrairAdministrador(data) ?? {
          avatar:
            typeof dados.avatar === "string"
              ? dados.avatar
              : undefined,
          email: dados.email,
          id: administradorId,
          nome: dados.nome,
        },
        0,
      );

      setAdministradores((adminsAtuais) =>
        adminsAtuais.map((admin) =>
          admin.id === administradorId
            ? {
                ...admin,
                ...administradorAtualizado,
                id: administradorId,
              }
            : admin,
        ),
      );

      toast.success("Administrador atualizado com sucesso!");
      setAdminEditando(null);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar o administrador.",
      );
      throw error;
    }
  };

  const excluirAdministrador = async (administradorId: Administrador["id"]) => {
    if (!ensureCanMutate()) return;

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      const response = await fetch(`${API_URL}/admins/${administradorId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const responseBody = await response.text();
      const data = responseBody ? parseApiResponse(responseBody) : null;

      if (!response.ok) {
        throw new Error(
          getApiErrorMessage(data, "Erro ao excluir administrador"),
        );
      }

      setAdministradores((adminsAtuais) =>
        adminsAtuais.filter((admin) => admin.id !== administradorId),
      );

      toast.success("Administrador excluído com sucesso!");
      setAdminExcluindo(null);
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Não foi possível excluir o administrador.",
      );
      throw error;
    }
  };

  return (
    <>
      <ListPanel
        ariaLabel="Administradores"
        title="Lista de administradores"
        description="Gerencie acessos e administradores do sistema."
        toolbar={
          <>
            <SearchInput
              placeholder="Buscar administrador..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
            />

            <PrimaryButton
              icon={Plus}
              onClick={abrirNovoAdministrador}
              disabled={isReadOnlyVisitor}
              title={isReadOnlyVisitor ? READ_ONLY_VISITOR_MESSAGE : undefined}
            >
              Novo administrador
            </PrimaryButton>
          </>
        }
        footer={
          <PaginatedFooter
            itemLabel="administradores"
            paginaAtual={paginaAtual}
            primeiroItem={primeiroItem}
            setPaginaAtual={setPaginaAtual}
            totalItens={administradoresFiltrados.length}
            totalPaginas={totalPaginas}
            ultimoItem={ultimoItem}
            onPageChange={closeMenu}
          />
        }
      >
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-[34rem] table-fixed text-left md:min-w-[44rem] xl:min-w-full">
            <thead className="bg-[var(--color-background)] text-xs uppercase tracking-wide text-[var(--color-text-secondary)]">
              <tr>
                <th className="w-[78%] px-3 py-3 font-semibold md:w-auto md:px-4">
                  Administrador
                </th>
                <th className="hidden px-4 py-3 font-semibold md:table-cell">
                  Email
                </th>
                <th className="hidden px-4 py-3 font-semibold lg:table-cell">
                  Criado em
                </th>
                <th className="w-[22%] px-2 py-3 text-right font-semibold md:w-[12%] md:px-4">
                  Ações
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--color-border)]">
              {isLoading ? (
                <TableLoadingRow colSpan={4} />
              ) : administradoresPaginados.length > 0 ? (
                administradoresPaginados.map((admin) => (
                  <AdministradorTableRow
                    key={admin.id}
                    admin={admin}
                    isMenuOpen={openId === admin.id}
                    onToggleMenu={() => toggleMenu(admin.id)}
                    onVisualizar={abrirVisualizacao}
                    onEditar={abrirEdicao}
                    onExcluir={abrirExclusao}
                    readOnly={isReadOnlyVisitor}
                  />
                ))
              ) : (
                <TableEmptyRow
                  colSpan={4}
                  message="Nenhum administrador encontrado."
                />
              )}
            </tbody>
          </table>
        </div>
      </ListPanel>

      {modalNovoAberto && (
        <NovoAdministradorModal
          onClose={() => setModalNovoAberto(false)}
          onSalvar={criarAdministrador}
        />
      )}

      {adminVisualizando && (
        <VisualizarAdministradorModal
          administrador={adminVisualizando}
          onClose={() => setAdminVisualizando(null)}
        />
      )}

      {adminEditando && (
        <EditarAdministradorModal
          administrador={adminEditando}
          onClose={() => setAdminEditando(null)}
          onSalvar={editarAdministrador}
        />
      )}

      {adminExcluindo && (
        <ExcluirAdministradorModal
          administrador={adminExcluindo}
          onClose={() => setAdminExcluindo(null)}
          onConfirmar={excluirAdministrador}
        />
      )}
    </>
  );
};
