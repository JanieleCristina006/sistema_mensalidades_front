import { useState, type FormEvent } from "react";
import { Check, Pencil } from "lucide-react";
import { toast } from "react-toastify";
import { IMaskInput } from "react-imask";

import type {
  ClienteComStatusAssinatura,
  NovoCliente,
} from "../types/clientes";

import { clienteEditSchema } from "../schemas/clienteEditSchema";
import { isGuestUser } from "../../../utils/authToken";
import { ensureCanMutate } from "../../../utils/guestAccess";

import { ModalActions } from "../../../components/ui/ModalActions";
import { ModalShell } from "../../../components/ui/ModalShell";

type EditarClienteModalProps = {
  cliente: ClienteComStatusAssinatura;
  onClose: () => void;
  onSalvar: (clienteId: number, cliente: NovoCliente) => Promise<void>;
};

export const EditarClienteModal = ({
  cliente,
  onClose,
  onSalvar,
}: EditarClienteModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [dadosCliente, setDadosCliente] = useState<NovoCliente>({
    nome: cliente.nome,
    email: cliente.email,
    cpf: cliente.cpf,
    telefone: cliente.telefone,
  });

  const [loading, setLoading] = useState(false);
  const isFormValid = clienteEditSchema.safeParse(dadosCliente).success;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || loading) return;

    if (!ensureCanMutate()) return;

    const result = clienteEditSchema.safeParse(dadosCliente);

    if (!result.success) {
      toast.error("Verifique os campos do formulário");
      return;
    }

    try {
      setLoading(true);

      await onSalvar(cliente.id, {
        nome: dadosCliente.nome.trim(),
        email: dadosCliente.email.trim(),
        cpf: dadosCliente.cpf.replace(/\D/g, ""),
        telefone: dadosCliente.telefone.replace(/\D/g, ""),
      });

      toast.success("Cliente atualizado com sucesso!");
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao atualizar cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Editar cliente"
      titleId="editar-cliente-title"
      description={cliente.nome}
      icon={Pencil}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit}>
        <div className="grid gap-4 p-3 sm:grid-cols-2 sm:p-4">

          {/* NOME */}
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Nome completo
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="text"
              required
              value={dadosCliente.nome}
              onChange={(e) =>
                setDadosCliente((prev) => ({
                  ...prev,
                  nome: e.target.value,
                }))
              }
              disabled={loading || isReadOnlyVisitor}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
              placeholder="Nome do cliente"
            />
          </label>

          {/* EMAIL */}
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Email
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="email"
              required
              value={dadosCliente.email}
              onChange={(e) =>
                setDadosCliente((prev) => ({
                  ...prev,
                  email: e.target.value,
                }))
              }
              disabled={loading || isReadOnlyVisitor}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
              placeholder="cliente@email.com"
            />
          </label>

          {/* CPF */}
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              CPF
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <IMaskInput
              mask="000.000.000-00"
              required
              value={dadosCliente.cpf}
              onAccept={(value) =>
                setDadosCliente((prev) => ({
                  ...prev,
                  cpf: value,
                }))
              }
              disabled={loading || isReadOnlyVisitor}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
              placeholder="000.000.000-00"
            />
          </label>

          {/* TELEFONE */}
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Telefone
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <IMaskInput
              mask="(00) 00000-0000"
              required
              value={dadosCliente.telefone}
              onAccept={(value) =>
                setDadosCliente((prev) => ({
                  ...prev,
                  telefone: value,
                }))
              }
              disabled={loading || isReadOnlyVisitor}
              className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
              placeholder="(00) 00000-0000"
            />
          </label>
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel={loading ? "Salvando..." : "Salvar alterações"}
          disabled={loading || isReadOnlyVisitor || !isFormValid}
          loading={loading}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
