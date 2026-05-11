import { useState, type ChangeEvent, type FormEvent } from "react";
import { Check, ImagePlus, Package, X } from "lucide-react";
import type { NovoPlano, StatusPlano } from "../types/planos";

type NovoPlanoModalProps = {
  onClose: () => void;
  onSalvar: (plano: NovoPlano) => void;
};

const planoInicial: NovoPlano = {
  banner: "",
  nome: "",
  descricao: "",
  preco: "",
  status: "ACTIVE",
};

export const NovoPlanoModal = ({ onClose, onSalvar }: NovoPlanoModalProps) => {
  const [plano, setPlano] = useState<NovoPlano>(planoInicial);

  const salvarPlano = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!plano.banner) {
      return;
    }

    onSalvar({
      banner: plano.banner.trim(),
      nome: plano.nome.trim(),
      descricao: plano.descricao.trim(),
      preco: plano.preco.trim(),
      status: plano.status,
    });
  };

  const selecionarBanner = (event: ChangeEvent<HTMLInputElement>) => {
    const arquivo = event.target.files?.[0];

    if (!arquivo) {
      return;
    }

    const leitor = new FileReader();

    leitor.onload = () => {
      if (typeof leitor.result !== "string") {
        return;
      }

      setPlano((planoAtual) => ({
        ...planoAtual,
        banner: leitor.result as string,
      }));
    };

    leitor.readAsDataURL(arquivo);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="novo-plano-title"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Package className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="novo-plano-title"
                className="text-base font-semibold text-[var(--color-text-primary)]"
              >
                Novo plano
              </h3>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                Dados principais do plano
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar modal"
            onClick={onClose}
            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={salvarPlano}>
          <div className="grid max-h-[calc(100vh-12rem)] gap-4 overflow-y-auto p-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 sm:col-span-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                Banner
              </span>
              {plano.banner ? (
                <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]">
                  <img
                    src={plano.banner}
                    alt={`Banner do plano ${plano.nome || "novo"}`}
                    className="h-40 w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-secondary)]">
                  <ImagePlus className="h-6 w-6" aria-hidden="true" />
                  <span className="mt-2 text-sm font-semibold">
                    Selecione uma imagem
                  </span>
                </div>
              )}
              <input
                type="file"
                required
                accept="image/*"
                onChange={selecionarBanner}
                className="block w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] text-sm text-[var(--color-text-primary)] file:mr-3 file:h-10 file:border-0 file:bg-[var(--color-primary)] file:px-4 file:text-sm file:font-semibold file:text-white hover:file:bg-[var(--color-primary-dark)]"
              />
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
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={plano.preco}
                onChange={(event) =>
                  setPlano((planoAtual) => ({
                    ...planoAtual,
                    preco: event.target.value,
                  }))
                }
                className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
                placeholder="119.90"
              />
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

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-dark)]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Salvar plano
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
