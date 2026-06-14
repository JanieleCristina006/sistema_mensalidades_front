import type { Dispatch, SetStateAction } from "react";
import { NumericFormat } from "react-number-format";
import type { StatusPlano } from "../../types/planos";

export type PlanoFormValues = {
  banner?: File | string | null;
  bannerPreview?: string;
  descricao: string;
  nome: string;
  preco: string;
  status: StatusPlano | null;
};

type PlanoFormFieldsProps = {
  disabled?: boolean;
  plano: PlanoFormValues;
  setPlano: Dispatch<SetStateAction<PlanoFormValues>>;
};

export const PlanoFormFields = ({
  disabled = false,
  plano,
  setPlano,
}: PlanoFormFieldsProps) => {
  return (
    <div className="grid gap-4 p-3 sm:grid-cols-2 sm:p-4">

      {/* BANNER */}
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Banner do plano
        </span>

        <input
          type="file"
          accept="image/*"
          disabled={disabled}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;

            setPlano((prev) => ({
              ...prev,
              banner: file, // ✔ arquivo real (backend)
              bannerPreview: URL.createObjectURL(file), // ✔ preview local
            }));
          }}
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2 text-sm text-[var(--color-text-primary)] file:mr-4 file:rounded-md file:border-0 file:bg-[var(--color-primary)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[var(--color-primary-dark)]"
        />

        {(plano.bannerPreview || plano.banner) && (
          <img
            src={plano.bannerPreview ?? (plano.banner as string)}
            alt="Preview do banner"
            className="mt-2 h-36 w-full rounded-xl object-cover sm:h-48"
          />
        )}
      </label>

      {/* NOME */}
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Nome
          <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
            *
          </span>
        </span>

        <input
          type="text"
          required
          value={plano.nome}
          disabled={disabled}
          onChange={(e) =>
            setPlano((prev) => ({
              ...prev,
              nome: e.target.value,
            }))
          }
          className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
          placeholder="Nome do plano"
        />
      </label>

      {/* DESCRIÇÃO */}
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Descrição
          <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
            *
          </span>
        </span>

        <textarea
          required
          rows={3}
          value={plano.descricao}
          disabled={disabled}
          onChange={(e) =>
            setPlano((prev) => ({
              ...prev,
              descricao: e.target.value,
            }))
          }
          className="resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
          placeholder="Descrição do plano"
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
          disabled={disabled}
          onValueChange={(values) =>
            setPlano((prev) => ({
              ...prev,
              preco: values.value,
            }))
          }
          className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
          placeholder="R$ 119,90"
        />
      </label>

      {/* STATUS */}
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Status
        </span>

        <select
          value={plano.status ?? "NULL"}
          disabled={disabled}
          onChange={(e) => {
            const value = e.target.value;

            setPlano((prev) => ({
              ...prev,
              status: value === "NULL" ? null : (value as StatusPlano),
            }));
          }}
          className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm outline-none focus:border-[var(--color-primary)]"
        >
          <option value="ACTIVE">Ativo</option>
          <option value="INACTIVE">Inativo</option>
          <option value="ARCHIVED">Arquivado</option>
          <option value="NULL">Sem status</option>
        </select>
      </label>

    </div>
  );
};
