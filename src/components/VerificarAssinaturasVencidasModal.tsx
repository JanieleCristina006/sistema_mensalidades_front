import { AlertTriangle, RefreshCw } from "lucide-react";
import { isGuestUser } from "../utils/authToken";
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
  const isReadOnlyVisitor = isGuestUser();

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
          A documentação expõe uma rotina para verificar assinaturas
          vencidas. Nesta interface, a ação apenas simula a atualização
          de status no estado local da pagina.
        </p>
      </div>

      <ModalActions
        confirmIcon={RefreshCw}
        confirmLabel="Verificar agora"
        confirmType="button"
        disabled={isReadOnlyVisitor}
        onCancel={onClose}
        onConfirm={onConfirmar}
      />
    </ModalShell>
  );
};
