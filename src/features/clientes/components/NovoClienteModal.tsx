import { useState, type FormEvent } from "react";
import { Check, ChevronDown, UserPlus } from "lucide-react";
import { IMaskInput } from "react-imask";
import { toast } from "react-toastify";

import { clienteSchema } from "../schemas/clienteSchema";

import type { NovoCliente, PlanoAssinatura } from "../types/clientes";
import { getAuthToken, isGuestUser } from "../../../utils/authToken";
import { ensureCanMutate } from "../../../utils/guestAccess";

import { ModalActions } from "../../../components/ui/ModalActions";
import { ModalShell } from "../../../components/ui/ModalShell";

type NovoClienteModalProps = {
  onClose: () => void;
  onClienteCriado: () => Promise<void> | void;
  planos: PlanoAssinatura[];
};

const clienteInicial: NovoCliente = {
  cpf: "",
  email: "",
  nome: "",
  telefone: "",
};

export const NovoClienteModal = ({
  onClose,
  onClienteCriado,
  planos,
}: NovoClienteModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [cliente, setCliente] = useState<NovoCliente>(clienteInicial);
  const [planoId, setPlanoId] = useState(planos[0]?.id ?? 0);
  const [loading, setLoading] = useState(false);
  const isFormValid = clienteSchema.safeParse({
    ...cliente,
    planoId,
  }).success;

  const setField = (field: keyof NovoCliente, value: string) => {
    setCliente((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const salvarCliente = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || loading) return;

    if (!ensureCanMutate()) return;

    const result = clienteSchema.safeParse({
      ...cliente,
      planoId,
    });

    if (!result.success) {
      toast.error("Verifique os campos do formulário");
      return;
    }

    setLoading(true);

    try {
      const token = getAuthToken();

      if (!token) {
        toast.error("Usuário não autenticado");
        return;
      }

      const response = await fetch(
        "https://sistemamensalidades.vps8317.panel.icontainer.cloud/clientes",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            nome: cliente.nome.trim(),
            email: cliente.email.trim(),
            cpf: cliente.cpf.replace(/\D/g, ""),
            telefone: cliente.telefone.replace(/\D/g, ""),
            plano_id: planoId,
          }),
        }
      );

      if (!response.ok) {
        toast.error("Erro ao salvar cliente");
        return;
      }

      toast.success("Cliente criado com sucesso!");

      setCliente(clienteInicial);
      setPlanoId(planos[0]?.id ?? 0);

      await onClienteCriado();

      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Erro inesperado ao salvar cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Novo cliente"
      titleId="novo-cliente-title"
      description="Cadastre um cliente e vincule um plano"
      icon={UserPlus}
      onClose={onClose}
    >
      <form onSubmit={salvarCliente}>
        <div className="grid gap-4 p-3 sm:grid-cols-2 sm:p-5">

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
              value={cliente.nome}
              onChange={(e) => setField("nome", e.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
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
              value={cliente.email}
              onChange={(e) => setField("email", e.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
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
              placeholder="000.000.000-00"
              value={cliente.cpf}
              onAccept={(value) => setField("cpf", value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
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
              placeholder="(00) 00000-0000"
              value={cliente.telefone}
              onAccept={(value) => setField("telefone", value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

        
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Plano
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <div className="relative">
              <select
                required
                value={planoId}
                onChange={(e) => setPlanoId(Number(e.target.value))}
                disabled={loading || isReadOnlyVisitor}
                className="h-11 w-full appearance-none rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 pr-10 text-sm outline-none focus:border-[var(--color-primary)]"
              >
                {planos.length === 0 && (
                  <option value={0}>Nenhum plano disponível</option>
                )}

                {planos.map((plano) => (
                  <option key={plano.id} value={plano.id}>
                    {plano.id} - {plano.nome}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]" />
            </div>
          </label>

        </div>

        {/* BOTÃO CORRETO COM SPINNER */}
        <ModalActions
          confirmIcon={Check}
          confirmLabel={loading ? "Salvando..." : "Salvar cliente"}
          disabled={loading || isReadOnlyVisitor || !isFormValid}
          loading={loading}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
