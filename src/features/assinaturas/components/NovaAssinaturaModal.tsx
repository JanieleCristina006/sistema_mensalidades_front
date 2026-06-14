import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  CalendarClock,
  Check,
  ChevronDown,
  FilePlus,
  Search,
} from "lucide-react";
import { toast } from "react-toastify";
import { novaAssinaturaSchema } from "../../../schemas/formSchemas";
import { formatarPrecoPlano } from "../../../utils/planoFormatters";
import { isGuestUser } from "../../../utils/authToken";
import { ensureCanMutate } from "../../../utils/guestAccess";
import { ModalActions } from "../../../components/ui/ModalActions";
import { ModalShell } from "../../../components/ui/ModalShell";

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

const normalizarBusca = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

export const NovaAssinaturaModal = ({
  cliente,
  clientes = [],
  onClose,
  onSalvar,
  planos,
}: NovaAssinaturaModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [clienteId, setClienteId] = useState(cliente?.id ?? 0);
  const [planoId, setPlanoId] = useState(0);
  const [loading, setLoading] = useState(false);

  const clienteSelecionado =
    cliente ?? clientes.find((clienteOpcao) => clienteOpcao.id === clienteId);

  const planoSelecionado = planos.find((plano) => plano.id === planoId);
  const isFormValid = novaAssinaturaSchema.safeParse({
    clienteId,
    planoId,
  }).success;
  const canSubmit =
    isFormValid &&
    (clientes.length > 0 || Boolean(cliente)) &&
    planos.length > 0 &&
    !isReadOnlyVisitor &&
    !loading;

  const fecharModal = () => {
    if (!loading) {
      onClose();
    }
  };

  const salvarAssinatura = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ensureCanMutate()) return;

    if (!isFormValid || loading) {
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
            <SearchableSelectField
              label="Cliente"
              value={clienteId}
              onChange={setClienteId}
              options={clientes}
              disabled={loading || isReadOnlyVisitor || clientes.length === 0}
              emptyMessage="Nenhum cliente encontrado"
              placeholder="Selecione um cliente"
              searchPlaceholder="Buscar cliente..."
              filterOption={(clienteOpcao, busca) => {
                const termo = normalizarBusca(busca);
                const termoNumerico = busca.replace(/\D/g, "");
                const cpfNumerico = clienteOpcao.cpf?.replace(/\D/g, "") ?? "";

                if (!termo && !termoNumerico) {
                  return true;
                }

                return (
                  normalizarBusca(clienteOpcao.nome).includes(termo) ||
                  normalizarBusca(clienteOpcao.email ?? "").includes(termo) ||
                  (termoNumerico !== "" && cpfNumerico.includes(termoNumerico))
                );
              }}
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
            disabled={loading || isReadOnlyVisitor || planos.length === 0}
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

type SearchableSelectFieldProps<TOption extends SelectOption> =
  SelectFieldProps<TOption> & {
    filterOption: (option: TOption, search: string) => boolean;
    searchPlaceholder: string;
  };

const SearchableSelectField = <TOption extends SelectOption>({
  disabled = false,
  emptyMessage,
  filterOption,
  label,
  onChange,
  options,
  placeholder,
  renderOption = (option) => option.nome,
  searchPlaceholder,
  value,
}: SearchableSelectFieldProps<TOption>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((option) => option.id === value);
  const filteredOptions = useMemo(
    () => options.filter((option) => filterOption(option, search)),
    [filterOption, options, search],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isOpen]);

  const handleSelect = (option: TOption) => {
    onChange(option.id);
    setIsOpen(false);
    setSearch("");
  };

  return (
    <div ref={containerRef} className="relative flex flex-col gap-2">
      <span className="text-sm font-semibold text-(--color-text-primary)">
        {label}
        <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
          *
        </span>
      </span>

      <button
        type="button"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-(--color-border) bg-(--color-background) px-3 text-left text-sm font-semibold text-[var(--color-text-primary)] outline-none transition-colors disabled:cursor-not-allowed disabled:opacity-70 focus:border-[var(--color-primary)]"
      >
        <span
          className={`min-w-0 truncate ${
            selectedOption ? "" : "text-[var(--color-text-secondary)]"
          }`}
        >
          {selectedOption ? renderOption(selectedOption) : placeholder}
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--color-text-secondary)] transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl">
          <div className="border-b border-[var(--color-border)] p-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
                aria-hidden="true"
              />

              <input
                autoFocus
                type="text"
                value={search}
                placeholder={searchPlaceholder}
                onChange={(event) => setSearch(event.target.value)}
                className="h-9 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 pr-9 text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto p-1" role="listbox">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const selected = option.id === value;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => handleSelect(option)}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      selected
                        ? "bg-[var(--color-primary)] text-white"
                        : "text-[var(--color-text-primary)] hover:bg-[var(--color-background)]"
                    }`}
                  >
                    {renderOption(option)}
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-2 text-sm text-[var(--color-text-secondary)]">
                {emptyMessage}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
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
      <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
        *
      </span>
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
