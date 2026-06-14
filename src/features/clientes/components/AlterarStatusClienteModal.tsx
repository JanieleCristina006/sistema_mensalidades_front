import { useState } from "react";

import {
  AlertTriangle,
  UserCheck,
  UserX,
} from "lucide-react";

import { toast } from "react-toastify";

import type { ClienteComStatusAssinatura } from "../types/clientes";
import { getAuthToken, isGuestUser } from "../../../utils/authToken";
import { ensureCanMutate } from "../../../utils/guestAccess";

import { ModalActions } from "../../../components/ui/ModalActions";
import { ModalShell } from "../../../components/ui/ModalShell";

type AlterarStatusClienteModalProps = {
  cliente: ClienteComStatusAssinatura;

  onClose: () => void;

  onConfirmar: (
    clienteId: number,
    status: "ACTIVE" | "INACTIVE"
  ) => void;
};

const API_URL =
  "https://sistemamensalidades.vps8317.panel.icontainer.cloud";

export const AlterarStatusClienteModal = ({
  cliente,
  onClose,
  onConfirmar,
}: AlterarStatusClienteModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [loading, setLoading] =
    useState(false);

  const clienteAtivo =
    cliente.status === "ACTIVE";

  const novoStatus =
    clienteAtivo
      ? "INACTIVE"
      : "ACTIVE";

  const handleAlterarStatus =
    async () => {
      if (loading) return;

      if (!ensureCanMutate()) return;

      try {
        setLoading(true);

        const token = getAuthToken();

        if (!token) {
          toast.error(
            "Usuário não autenticado"
          );

          return;
        }

        const response = await fetch(
          `${API_URL}/clientes/${cliente.id}/status`,
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",

              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify({
              status: novoStatus,
            }),
          }
        );

        if (!response.ok) {
          toast.error(
            clienteAtivo
              ? "Erro ao inativar cliente"
              : "Erro ao ativar cliente"
          );

          return;
        }

        toast.success(
          clienteAtivo
            ? "Cliente inativado com sucesso!"
            : "Cliente ativado com sucesso!"
        );

        onConfirmar(
          cliente.id,
          novoStatus
        );

        onClose();
      } catch (error) {
        console.error(error);

        toast.error(
          clienteAtivo
            ? "Erro inesperado ao inativar cliente"
            : "Erro inesperado ao ativar cliente"
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <ModalShell
      title={
        clienteAtivo
          ? "Inativar cliente"
          : "Ativar cliente"
      }
      titleId="alterar-status-cliente-title"
      description={
        clienteAtivo
          ? "Confirme a inativação do cliente."
          : "Confirme a ativação do cliente."
      }
      icon={AlertTriangle}
      iconTone={
        clienteAtivo
          ? "danger"
          : "success"
      }
      maxWidth="md"
      onClose={onClose}
    >
      <div className="p-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
          <p className="font-semibold text-[var(--color-text-primary)]">
            {cliente.nome}
          </p>

          <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
            {cliente.email}
          </p>
        </div>

        {clienteAtivo ? (
          <div className="mt-4 rounded-xl border border-[color-mix(in_srgb,var(--color-error)_24%,transparent)] bg-[color-mix(in_srgb,var(--color-error)_8%,transparent)] p-4">
            <p className="text-sm font-medium text-[var(--color-error)]">
              Este cliente será marcado
              como inativo.
            </p>

            <p className="mt-2 text-sm text-[var(--color-error)]">
              Os dados continuarão
              salvos no sistema, porém
              o cliente poderá deixar
              de aparecer nas listagens
              padrão e novas ações
              poderão ser bloqueadas.
            </p>
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[color-mix(in_srgb,var(--color-success)_24%,transparent)] bg-[color-mix(in_srgb,var(--color-success)_8%,transparent)] p-4">
            <p className="text-sm font-medium text-[var(--color-success)]">
              Este cliente será marcado
              como ativo novamente.
            </p>

            <p className="mt-2 text-sm text-[var(--color-success)]">
              O cliente voltará a
              aparecer normalmente nas
              listagens e poderá
              utilizar novamente os
              recursos disponíveis no
              sistema.
            </p>
          </div>
        )}
      </div>

      <ModalActions
        confirmIcon={
          clienteAtivo
            ? UserX
            : UserCheck
        }
        confirmLabel={
          loading
            ? clienteAtivo
              ? "Inativando..."
              : "Ativando..."
            : clienteAtivo
              ? "Inativar cliente"
              : "Ativar cliente"
        }
        confirmTone={
          clienteAtivo
            ? "danger"
            : "success"
        }
        confirmType="button"
        disabled={loading || isReadOnlyVisitor}
        loading={loading}
        onCancel={onClose}
        onConfirm={
          handleAlterarStatus
        }
      />
    </ModalShell>
  );
};
