import { useState, type FormEvent } from "react";
import { Check, Package } from "lucide-react";
import { PlanoFormFields } from "./forms/PlanoFormFields";
import type { NovoPlano } from "../types/planos";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type NovoPlanoModalProps = {
  onClose: () => void;
  onSalvar: (plano: NovoPlano) => void;
};

const planoInicial: NovoPlano = {
  descricao: "",
  nome: "",
  preco: "",
  status: "ACTIVE",
};

export const NovoPlanoModal = ({
  onClose,
  onSalvar,
}: NovoPlanoModalProps) => {
  const [plano, setPlano] = useState<NovoPlano>(planoInicial);

  const salvarPlano = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSalvar({
      descricao: plano.descricao.trim(),
      nome: plano.nome.trim(),
      preco: plano.preco.trim(),
      status: plano.status,
    });
  };

  return (
    <ModalShell
      title="Novo plano"
      titleId="novo-plano-title"
      description="Dados principais do plano"
      icon={Package}
      onClose={onClose}
    >
      <form onSubmit={salvarPlano}>
        <PlanoFormFields
          plano={plano}
          setPlano={setPlano}
        />

        <ModalActions
          confirmIcon={Check}
          confirmLabel="Salvar plano"
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
