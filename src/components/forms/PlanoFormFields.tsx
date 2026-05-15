import type { Dispatch, SetStateAction } from "react";
import type { NovoPlano, StatusPlano } from "../../types/planos";

type PlanoFormFieldsProps = {
  plano: NovoPlano;
  setPlano: Dispatch<SetStateAction<NovoPlano>>;
};

export const PlanoFormFields = ({ plano, setPlano }: PlanoFormFieldsProps) => {
  return (
    <div className="grid max-h-[calc(100vh-12rem)] gap-4 overflow-y-auto p-4 sm:grid-cols-2">
      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Banner do plano
        </span>

        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            const arquivo = event.target.files?.[0];

            if (!arquivo) return;

            const imageUrl = URL.createObjectURL(arquivo);

            setPlano((planoAtual) => ({
              ...planoAtual,
              banner: imageUrl,
            }));
          }}
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2 text-sm text-[var(--color-text-primary)] file:mr-4 file:rounded-md file:border-0 file:bg-[var(--color-primary)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[var(--color-primary-dark)]"
        />

        {plano.banner && (
          <img
            src={plano.banner}
            alt="Preview do banner"
            className="mt-2 h-48 w-full rounded-xl object-cover"
          />
        )}
      </label>

      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Nome
        </span>
        <input
          type="text"
          required
          value={plano.nome}
          onChange={(event) =>
            setPlano((planoAtual) => ({
              ...planoAtual,
              nome: event.target.value,
            }))
          }
          className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
          placeholder="Nome do plano"
        />
      </label>

      <label className="flex flex-col gap-2 sm:col-span-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Descricao
        </span>
        <textarea
          required
          rows={3}
          value={plano.descricao}
          onChange={(event) =>
            setPlano((planoAtual) => ({
              ...planoAtual,
              descricao: event.target.value,
            }))
          }
          className="resize-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
          placeholder="Descricao do plano"
        />
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Preco
        </span>
        <div className="relative">
          <span className="absolute top-1/2 left-3 -translate-y-1/2 text-sm font-medium text-[var(--color-text-secondary)]">
            R$
          </span>

          <input
            type="number"
            required
            
            
            value={plano.preco}
            onChange={(event) =>
              setPlano((planoAtual) => ({
                ...planoAtual,
                preco: event.target.value,
              }))
            }
            className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] pr-3 pl-10 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
            placeholder="119,90"
          />
        </div>
      </label>

      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-[var(--color-text-primary)]">
          Status
        </span>
        <select
          value={plano.status ?? "NULL"}
          onChange={(event) => {
            const statusSelecionado = event.target.value;

            setPlano((planoAtual) => ({
              ...planoAtual,
              status:
                statusSelecionado === "NULL"
                  ? null
                  : (statusSelecionado as StatusPlano),
            }));
          }}
          className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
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
