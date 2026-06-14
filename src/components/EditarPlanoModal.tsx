import { useEffect, useState, type FormEvent } from "react";
import { Check, Pencil } from "lucide-react";

import {
  PlanoFormFields,
  type PlanoFormValues,
} from "./forms/PlanoFormFields";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

import type { Plano } from "../types/planos";
import { editarPlanoSchema } from "../schemas/formSchemas";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";

type EditarPlanoModalProps = {
  onClose: () => void;
  plano: Plano;
  onSalvar: (planoId: number, formData: FormData) => Promise<Plano | void>;
};

const normalizarPrecoParaCampo = (preco: Plano["preco"]) => {
  const precoTexto = String(preco ?? "").trim();

  if (!precoTexto) {
    return "";
  }

  const precoSemMoeda = precoTexto.replace(/[^\d,.-]/g, "");

  return precoSemMoeda.includes(",")
    ? precoSemMoeda.replace(/\./g, "").replace(",", ".")
    : precoSemMoeda;
};

export const EditarPlanoModal = ({
  onClose,
  plano,
  onSalvar,
}: EditarPlanoModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [carregando, setCarregando] = useState(false);

  const [dadosPlano, setDadosPlano] = useState<PlanoFormValues>({
    nome: "",
    descricao: "",
    preco: "",
    status: null,
    banner: null,
    bannerPreview: "",
  });
  const isFormValid = editarPlanoSchema.safeParse(dadosPlano).success;

  // 🔥 garante sync quando abrir modal
  useEffect(() => {
    setDadosPlano({
      nome: plano.nome ?? "",
      descricao: plano.descricao ?? "",
      preco: normalizarPrecoParaCampo(plano.preco),
      status: plano.status ?? null,
      banner: null,
      bannerPreview: plano.banner ?? "",
    });
  }, [plano]);

  const salvarPlano = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || carregando) return;

    if (!ensureCanMutate()) return;

    try {
      setCarregando(true);

      const formData = new FormData();

      formData.append("nome", dadosPlano.nome.trim());
      formData.append("descricao", dadosPlano.descricao.trim());
      formData.append("preco", dadosPlano.preco.trim());

      if (dadosPlano.status) {
        formData.append("status", dadosPlano.status);
      }

      if (dadosPlano.banner) {
        formData.append("banner", dadosPlano.banner);
      }

      // 🔥 espera retorno atualizado do backend
      const atualizado = await onSalvar(plano.id, formData);

      // opcional: se quiser atualizar UI imediatamente
      if (atualizado && typeof atualizado === "object") {
        setDadosPlano((prev) => ({
          ...prev,
          bannerPreview: (atualizado as Plano).banner ?? prev.bannerPreview,
        }));
      }

      onClose();
    } catch (error) {
      console.error("Erro ao editar plano:", error);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <ModalShell
      title="Editar plano"
      titleId="editar-plano-title"
      description={plano.nome}
      icon={Pencil}
      onClose={onClose}
    >
      <form onSubmit={salvarPlano} className="space-y-6">
        <PlanoFormFields
          plano={dadosPlano}
          setPlano={setDadosPlano}
          disabled={carregando || isReadOnlyVisitor}
        />

        <ModalActions
          confirmIcon={Check}
          confirmLabel={carregando ? "Salvando..." : "Salvar alterações"}
          disabled={carregando || isReadOnlyVisitor || !isFormValid}
          loading={carregando}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
