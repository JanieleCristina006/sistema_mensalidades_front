import { AlertTriangle, RefreshCw } from "lucide-react";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type VerificarAssinaturasVencidasModalProps = {
  onClose: () => void;
  onConfirmar: () => void;
};

export const VerificarAssinaturasVencidasModal = ({
  onClose,
  onConfirmar,
}: VerificarAssinaturasVencidasModalProps) => {
  return (
    <ModalShell
      title="Verificar vencidas"
      titleId="verificar-vencidas-title"
      description="Atualize assinaturas pendentes fora do prazo."
      icon={AlertTriangle}
      maxWidth="md"
      onClose={onClose}
    >
      <div className="p-4">
        <p className="text-sm text-[var(--color-text-secondary)]">
          A documentacao expõe uma rotina para verificar assinaturas
          vencidas. Nesta interface, a acao apenas simula a atualizacao
          de status no estado local da pagina.
        </p>
      </div>

      <ModalActions
        confirmIcon={RefreshCw}
        confirmLabel="Verificar agora"
        confirmType="button"
        onCancel={onClose}
        onConfirm={onConfirmar}
      />
    </ModalShell>
  );
};
