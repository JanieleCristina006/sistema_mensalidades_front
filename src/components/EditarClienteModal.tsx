import { useState, type FormEvent } from "react";
import { Check, Pencil, X } from "lucide-react";
import type { ClienteComStatusAssinatura, NovoCliente } from "../types/clientes";

type EditarClienteModalProps = {
  cliente: ClienteComStatusAssinatura;
  onClose: () => void;
  onSalvar: (clienteId: number, cliente: NovoCliente) => void;
};

export const EditarClienteModal = ({
  cliente,
  onClose,
  onSalvar,
}: EditarClienteModalProps) => {
  const [dadosCliente, setDadosCliente] = useState<NovoCliente>({
    nome: cliente.nome,
    email: cliente.email,
    cpf: cliente.cpf,
    telefone: cliente.telefone,
  });

  const salvarCliente = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    onSalvar(cliente.id, {
      nome: dadosCliente.nome.trim(),
      email: dadosCliente.email.trim(),
      cpf: dadosCliente.cpf.trim(),
      telefone: dadosCliente.telefone.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="editar-cliente-title"
      onMouseDown={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Pencil className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="editar-cliente-title"
                className="text-base font-semibold text-[var(--color-text-primary)]"
              >
                Editar cliente
              </h3>
              <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
                {cliente.nome}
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

        <form onSubmit={salvarCliente}>
          <div className="grid max-h-[calc(100vh-12rem)] gap-4 overflow-y-auto p-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 sm:col-span-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                Nome completo
              </span>
              <input
                type="text"
                required
                value={dadosCliente.nome}
                onChange={(event) =>
                  setDadosCliente((clienteAtual) => ({
                    ...clienteAtual,
                    nome: event.target.value,
                  }))
                }
                className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
                placeholder="Nome do cliente"
              />
            </label>

            <label className="flex flex-col gap-2 sm:col-span-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                Email
              </span>
              <input
                type="email"
                required
                value={dadosCliente.email}
                onChange={(event) =>
                  setDadosCliente((clienteAtual) => ({
                    ...clienteAtual,
                    email: event.target.value,
                  }))
                }
                className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
                placeholder="cliente@email.com"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                CPF
              </span>
              <input
                type="text"
                required
                value={dadosCliente.cpf}
                onChange={(event) =>
                  setDadosCliente((clienteAtual) => ({
                    ...clienteAtual,
                    cpf: event.target.value,
                  }))
                }
                className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
                placeholder="000.000.000-00"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">
                Telefone
              </span>
              <input
                type="tel"
                required
                value={dadosCliente.telefone}
                onChange={(event) =>
                  setDadosCliente((clienteAtual) => ({
                    ...clienteAtual,
                    telefone: event.target.value,
                  }))
                }
                className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
                placeholder="(00) 00000-0000"
              />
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
              Salvar alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
