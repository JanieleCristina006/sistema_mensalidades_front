import { AlertTriangle, Trash2 } from "lucide-react";

import type { Administrador } from "../types/administradores";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";

import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ExcluirAdministradorModalProps = {
  administrador: Administrador;
  onClose: () => void;
  onConfirmar: (administradorId: Administrador["id"]) => Promise<void> | void;
};

export const ExcluirAdministradorModal = ({
  administrador,
  onClose,
  onConfirmar,
}: ExcluirAdministradorModalProps) => {
  const isReadOnlyVisitor = isGuestUser();

  return (
    <ModalShell
      title="Excluir administrador"
      titleId="excluir-administrador-title"
      description="Confirme a remocao do acesso."
      icon={AlertTriangle}
      iconTone="danger"
      maxWidth="md"
      onClose={onClose}
    >
      <div className="p-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
          <p className="font-semibold text-[var(--color-text-primary)]">
            {administrador.nome}
          </p>

          <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
            {administrador.email}
          </p>
        </div>

        <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
          Esta ação remove o administrador da lista de acessos do sistema.
        </p>
      </div>

      <ModalActions
        confirmIcon={Trash2}
        confirmLabel="Excluir"
        confirmTone="danger"
        confirmType="button"
        disabled={isReadOnlyVisitor}
        onCancel={onClose}
        onConfirm={() => {
          if (!ensureCanMutate()) return;

          onConfirmar(administrador.id);
        }}
      />
    </ModalShell>
  );
};
