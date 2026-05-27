import { useState, type FormEvent } from "react";
import { CalendarClock, Check, ChevronDown, FilePlus } from "lucide-react";
import { toast } from "react-toastify";
import { formatarPrecoPlano } from "../utils/planoFormatters";
import { ensureCanMutate } from "../utils/guestAccess";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ClienteAssinaturaOpcao = {
  cpf?: string;
  email?: string;
  id: number;
  nome: string;
};

type PlanoAssinaturaOpcao = {
  id: number;
  nome: string;
  preco?: number | string;
};

type NovaAssinaturaModalProps = {
  cliente?: ClienteAssinaturaOpcao;
  clientes?: ClienteAssinaturaOpcao[];
  onClose: () => void;
  onSalvar: (clienteId: number, planoId: number) => Promise<void> | void;
  planos: PlanoAssinaturaOpcao[];
};

const formatarCpf = (cpf?: string) => {
  const numeros = cpf?.replace(/\D/g, "") ?? "";

  if (numeros.length !== 11) {
    return cpf?.trim() ?? "";
  }

  return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

export const NovaAssinaturaModal = ({
  cliente,
  clientes = [],
  onClose,
  onSalvar,
  planos,
}: NovaAssinaturaModalProps) => {
  const [clienteId, setClienteId] = useState(cliente?.id ?? 0);
  const [planoId, setPlanoId] = useState(0);
  const [loading, setLoading] = useState(false);

  const clienteSelecionado =
    cliente ?? clientes.find((clienteOpcao) => clienteOpcao.id === clienteId);

  const planoSelecionado = planos.find((plano) => plano.id === planoId);
  const canSubmit =
    clienteId !== 0 &&
    planoId !== 0 &&
    (clientes.length > 0 || Boolean(cliente)) &&
    planos.length > 0 &&
    !loading;

  const fecharModal = () => {
    if (!loading) {
      onClose();
    }
  };

  const salvarAssinatura = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ensureCanMutate()) return;

    if (clienteId === 0 || planoId === 0 || loading) {
      toast.error("Selecione cliente e plano para criar a assinatura.");
      return;
    }

    setLoading(true);

    try {
      await onSalvar(clienteId, planoId);
      setLoading(false);
      onClose();
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Nova assinatura"
      titleId="nova-assinatura-title"
      description={cliente?.nome ?? "Vincule um cliente a um plano"}
      icon={FilePlus}
      maxWidth="xl"
      onClose={fecharModal}
    >
      <form onSubmit={salvarAssinatura}>
        <div className="grid gap-4 p-4">
          {cliente ? (
            <div className="rounded-xl border border-(--color-border) bg-(--color-background) p-3">
              <span className="text-xs font-semibold uppercase text-(--color-text-secondary)">
                Cliente
              </span>
              <p className="mt-1 font-semibold text-(--color-text-primary)">
                {cliente.nome}
              </p>
              {cliente.email && (
                <p className="mt-1 text-sm text-(--color-text-secondary)">
                  {cliente.email}
                </p>
              )}
            </div>
          ) : (
            <SelectField
              label="Cliente"
              value={clienteId}
              onChange={setClienteId}
              options={clientes}
              disabled={loading || clientes.length === 0}
              emptyMessage="Nenhum cliente disponivel"
              placeholder="Selecione um cliente"
              renderOption={(clienteOpcao) =>
                formatarCpf(clienteOpcao.cpf)
                  ? `${clienteOpcao.nome} - ${formatarCpf(clienteOpcao.cpf)}`
                  : clienteOpcao.nome
              }
            />
          )}

          <SelectField
            label="Plano"
            value={planoId}
            onChange={setPlanoId}
            options={planos}
            disabled={loading || planos.length === 0}
            emptyMessage="Nenhum plano disponivel"
            placeholder="Selecione um plano"
            renderOption={(plano) =>
              plano.preco === undefined
                ? plano.nome
                : `${plano.nome} - ${formatarPrecoPlano(String(plano.preco))}`
            }
          />

          {clienteSelecionado && planoSelecionado && (
            <div className="rounded-xl border border-(--color-border) bg-(--color-background) p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-(--color-text-secondary)">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Resumo
              </div>

              <div className="mt-3 grid gap-2 text-sm">
                <p className="font-semibold text-(--color-text-primary)">
                  {clienteSelecionado.nome}
                </p>
                <p className="text-(--color-text-secondary)">
                  {planoSelecionado.nome}
                  {planoSelecionado.preco !== undefined &&
                    ` - ${formatarPrecoPlano(String(planoSelecionado.preco))}`}
                </p>
              </div>
            </div>
          )}
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel={loading ? "Salvando..." : "Salvar assinatura"}
          disabled={!canSubmit}
          loading={loading}
          onCancel={fecharModal}
        />
      </form>
    </ModalShell>
  );
};

type SelectOption = {
  id: number;
  nome: string;
};

type SelectFieldProps<TOption extends SelectOption> = {
  disabled?: boolean;
  emptyMessage: string;
  label: string;
  onChange: (id: number) => void;
  options: TOption[];
  placeholder: string;
  renderOption?: (option: TOption) => string;
  value: number;
};

const SelectField = <TOption extends SelectOption>({
  disabled = false,
  emptyMessage,
  label,
  onChange,
  options,
  placeholder,
  renderOption = (option) => option.nome,
  value,
}: SelectFieldProps<TOption>) => (
  <label className="flex flex-col gap-2">
    <span className="text-sm font-semibold text-(--color-text-primary)">
      {label}
    </span>

    <div className="relative">
      <select
        required
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full appearance-none rounded-xl border border-(--color-border) bg-(--color-background) px-3 pr-9 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-70 focus:border-[var(--color-primary)]"
      >
        <option value={0}>
          {options.length === 0 ? emptyMessage : placeholder}
        </option>

        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {renderOption(option)}
          </option>
        ))}
      </select>

      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
        aria-hidden="true"
      />
    </div>
  </label>
);
