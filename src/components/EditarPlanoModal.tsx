import { useState, type FormEvent } from "react";
import { Check, Pencil } from "lucide-react";
import { PlanoFormFields } from "./forms/PlanoFormFields";
import type { NovoPlano, Plano } from "../types/planos";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type EditarPlanoModalProps = {
  onClose: () => void;
  onSalvar: (planoId: number, plano: NovoPlano) => void;
  plano: Plano;
};

export const EditarPlanoModal = ({
  onClose,
  onSalvar,
  plano,
}: EditarPlanoModalProps) => {
  const [dadosPlano, setDadosPlano] = useState<NovoPlano>({
    descricao: plano.descricao,
    nome: plano.nome,
    preco: plano.preco,
    status: plano.status,
  });

  const salvarPlano = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSalvar(plano.id, {
      descricao: dadosPlano.descricao.trim(),
      nome: dadosPlano.nome.trim(),
      preco: dadosPlano.preco.trim(),
      status: dadosPlano.status,
    });
  };

  return (
    <ModalShell
      title="Editar plano"
      titleId="editar-plano-title"
      description={plano.nome}
      icon={Pencil}
      onClose={onClose}
    >
      <form onSubmit={salvarPlano}>
        <PlanoFormFields
          plano={dadosPlano}
          setPlano={setDadosPlano}
        />

        <ModalActions
          confirmIcon={Check}
          confirmLabel="Salvar alteracoes"
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
