import { useState, type FormEvent } from "react";
import { Check, ChevronDown, FilePlus } from "lucide-react";
import type {
  ClienteComStatusAssinatura,
  PlanoAssinatura,
} from "../types/clientes";
import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type ClienteAssinaturaOpcao = {
  id: number;
  nome: string;
};

type NovaAssinaturaModalProps = {
  cliente?: ClienteComStatusAssinatura;
  clientes?: ClienteAssinaturaOpcao[];
  onClose: () => void;
  onSalvar: (clienteId: number, planoId: number) => void;
  planos: PlanoAssinatura[];
};

export const NovaAssinaturaModal = ({
  cliente,
  clientes = [],
  onClose,
  onSalvar,
  planos,
}: NovaAssinaturaModalProps) => {
  const [clienteId, setClienteId] = useState(cliente?.id ?? clientes[0]?.id ?? 0);
  const [planoId, setPlanoId] = useState(planos[0]?.id ?? 0);

  const salvarAssinatura = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (clienteId === 0 || planoId === 0) {
      return;
    }

    onSalvar(clienteId, planoId);
  };

  return (
    <ModalShell
      title="Nova assinatura"
      titleId="nova-assinatura-title"
      description={cliente?.nome ?? "Vincule um cliente a um plano"}
      icon={FilePlus}
      maxWidth="xl"
      onClose={onClose}
    >
      <form onSubmit={salvarAssinatura}>
        <div className="grid gap-4 p-4">
          {cliente ? (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
              <span className="text-xs font-semibold uppercase text-[var(--color-text-secondary)]">
                Cliente
              </span>
              <p className="mt-1 font-semibold text-[var(--color-text-primary)]">
                {cliente.nome}
              </p>
            </div>
          ) : (
            <SelectField
              label="Cliente"
              value={clienteId}
              onChange={setClienteId}
              options={clientes}
            />
          )}

          <SelectField
            label="Plano"
            value={planoId}
            onChange={setPlanoId}
            options={planos}
            renderOption={(plano) => `${plano.id} - ${plano.nome}`}
          />
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel="Salvar assinatura"
          disabled={clienteId === 0 || planoId === 0}
          onCancel={onClose}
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
  label: string;
  onChange: (id: number) => void;
  options: TOption[];
  renderOption?: (option: TOption) => string;
  value: number;
};

const SelectField = <TOption extends SelectOption>({
  label,
  onChange,
  options,
  renderOption = (option) => option.nome,
  value,
}: SelectFieldProps<TOption>) => (
  <label className="flex flex-col gap-2">
    <span className="text-sm font-semibold text-[var(--color-text-primary)]">
      {label}
    </span>

    <div className="relative">
      <select
        required
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 pr-9 text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-primary)]"
      >
        {options.length === 0 && <option value={0}>Nenhuma opcao</option>}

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
