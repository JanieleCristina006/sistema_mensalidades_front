import { AlertTriangle, Trash2 } from "lucide-react";
import type { Plano } from "../types/planos";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ExcluirPlanoModalProps = {
  onClose: () => void;
  onConfirmar: (planoId: number) => void;
  plano: Plano;
};

export const ExcluirPlanoModal = ({
  onClose,
  onConfirmar,
  plano,
}: ExcluirPlanoModalProps) => {
  const isReadOnlyVisitor = isGuestUser();

  return (
    <ModalShell
      title="Excluir plano"
      titleId="excluir-plano-title"
      description="Confirme a remocao do cadastro."
      icon={AlertTriangle}
      iconTone="danger"
      maxWidth="md"
      onClose={onClose}
    >
      <div className="p-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
          <p className="font-semibold capitalize text-[var(--color-text-primary)]">
            {plano.nome}
          </p>
          <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
            {plano.descricao}
          </p>
        </div>

        <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
          Esta ação remove o plano da tabela local. Assinaturas
          vinculadas devem ser tratadas no backend quando a integração
          estiver ativa.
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

          onConfirmar(plano.id);
        }}
      />
    </ModalShell>
  );
};
