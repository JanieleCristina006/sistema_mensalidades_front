import { useState, type FormEvent } from "react";
import { Check, Package } from "lucide-react";
import { NumericFormat } from "react-number-format";
import { toast } from "react-toastify";

import { novoPlanoSchema } from "../schemas/formSchemas";
import type { NovoPlano } from "../types/planos";
import { getAuthToken, isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";

import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type NovoPlanoModalProps = {
  onClose: () => void;
};

const planoInicial: NovoPlano = {
  banner: "",
  descricao: "",
  nome: "",
  preco: "",
  status: "ACTIVE",
};

export const NovoPlanoModal = ({ onClose }: NovoPlanoModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [plano, setPlano] = useState<NovoPlano>(planoInicial);

  const [bannerFile, setBannerFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const isFormValid = novoPlanoSchema.safeParse({
    ...plano,
    banner: bannerFile,
  }).success;

  const setField = (field: keyof NovoPlano, value: string) => {
    setPlano((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const salvarPlano = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || loading) return;

    if (!ensureCanMutate()) return;

    if (!bannerFile) {
      toast.error("Selecione uma imagem para o banner");
      return;
    }

    setLoading(true);

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Usuário não autenticado");
        return;
      }

      const formData = new FormData();

      formData.append("nome", plano.nome.trim());

      formData.append("descricao", plano.descricao.trim());

      formData.append("preco", plano.preco.trim());

      formData.append("status", plano.status ?? "");

      formData.append("banner", bannerFile);

      const response = await fetch(
        "https://sistemamensalidades.vps8317.panel.icontainer.cloud/planos",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        },
      );

      if (!response.ok) {
        toast.error("Erro ao salvar plano");
        return;
      }

      toast.success("Plano criado com sucesso!");

      setPlano(planoInicial);
      setBannerFile(null);

      onClose();
    } catch (error) {
      console.error(error);

      toast.error("Erro inesperado ao salvar plano");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Novo plano"
      titleId="novo-plano-title"
      description="Dados principais do plano"
      icon={Package}
      onClose={onClose}
    >
      <form onSubmit={salvarPlano} className="flex flex-col">
        <div className="grid gap-4 p-3 sm:gap-5 sm:p-5">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-(--color-text-primary)">
              Nome do plano
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="text"
              required
              value={plano.nome}
              onChange={(e) => setField("nome", e.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Banner
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="file"
              accept="image/*"
              required
              disabled={loading || isReadOnlyVisitor}
              onChange={(e) => {
                const file = e.target.files?.[0];

                if (file) {
                  setBannerFile(file);
                }
              }}
              className="w-full rounded-xl border border-(--color-border) bg-(--color-background) p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:px-3 file:py-2 file:text-white sm:file:mr-4 sm:file:px-4"
            />
          </label>

          {bannerFile && (
            <div className="overflow-hidden rounded-2xl border border-(--color-border)">
              <img
                src={URL.createObjectURL(bannerFile)}
                alt="Preview do banner"
                className="h-36 w-full object-cover sm:h-52"
              />
            </div>
          )}

          {/* DESCRIÇÃO */}
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-(--color-text-primary)">
              Descrição
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <textarea
              required
              value={plano.descricao}
              onChange={(e) => setField("descricao", e.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="min-h-28 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

          {/* PREÇO */}
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Preço
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <NumericFormat
              required
              decimalScale={2}
              fixedDecimalScale
              thousandSeparator="."
              decimalSeparator=","
              prefix="R$ "
              allowNegative={false}
              value={plano.preco}
              valueIsNumericString
              placeholder="R$ 0,00"
              onValueChange={(values) => setField("preco", values.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>
        </div>

        <div className="bg-[var(--color-surface)]">
          <ModalActions
            confirmIcon={Check}
            confirmLabel={loading ? "Salvando..." : "Salvar plano"}
            disabled={loading || isReadOnlyVisitor || !isFormValid}
            loading={loading}
            onCancel={onClose}
          />
        </div>
      </form>
    </ModalShell>
  );
};
