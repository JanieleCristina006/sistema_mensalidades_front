import { AlertTriangle, Ban } from "lucide-react";
import type { Assinatura } from "../types/assinaturas";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type CancelarAssinaturaModalProps = {
  assinatura: Assinatura;
  onClose: () => void;
  onConfirmar: (assinaturaId: number) => void;
};

export const CancelarAssinaturaModal = ({
  assinatura,
  onClose,
  onConfirmar,
}: CancelarAssinaturaModalProps) => {
  return (
    <ModalShell
      title="Cancelar assinatura"
      titleId="cancelar-assinatura-title"
      description="Confirme o cancelamento da assinatura."
      icon={AlertTriangle}
      iconTone="danger"
      maxWidth="md"
      onClose={onClose}
    >
      <div className="p-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
          <p className="font-semibold text-[var(--color-text-primary)]">
            {assinatura.clienteNome}
          </p>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {assinatura.planoNome}
          </p>
        </div>

        <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
          Na API, esta acao corresponde ao endpoint de cancelamento da
          assinatura. Aqui ela apenas muda o status local para cancelada.
        </p>
      </div>

      <ModalActions
        confirmIcon={Ban}
        confirmLabel="Cancelar assinatura"
        confirmTone="danger"
        confirmType="button"
        onCancel={onClose}
        onConfirm={() => onConfirmar(assinatura.id)}
      />
    </ModalShell>
  );
};
