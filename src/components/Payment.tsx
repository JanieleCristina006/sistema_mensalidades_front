import { Link } from "react-router-dom";

export type PagamentoRecente = {
  cliente: string;
  id: number;
  referencia: string;
  status: "FAILED" | "PAID" | "PENDING" | "REFUNDED";
  to?: string;
  valor: number;
};

type PagamentosRecentesProps = {
  isLoading?: boolean;
  pagamentos: PagamentoRecente[];
};

const statusStyle: Record<
  PagamentoRecente["status"],
  { label: string; background: string; color: string }
> = {
  FAILED: {
    label: "Falhou",
    background: "color-mix(in srgb, var(--color-error) 12%, transparent)",
    color: "var(--color-error)",
  },
  PAID: {
    label: "Pago",
    background: "color-mix(in srgb, var(--color-success) 12%, transparent)",
    color: "var(--color-success)",
  },
  PENDING: {
    label: "Pendente",
    background: "color-mix(in srgb, var(--color-warning) 14%, transparent)",
    color: "var(--color-warning)",
  },
  REFUNDED: {
    label: "Reembolsado",
    background:
      "color-mix(in srgb, var(--color-text-secondary) 12%, transparent)",
    color: "var(--color-text-secondary)",
  },
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "--";

export const PagamentosRecentes = ({
  isLoading = false,
  pagamentos,
}: PagamentosRecentesProps) => {
  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-(--color-border) bg-(--color-surface) p-4 shadow-sm xl:h-96 2xl:h-[28rem] 2xl:p-5">
      <div className="mb-3 flex shrink-0 items-start justify-between gap-3 2xl:mb-5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-(--color-text-primary) 2xl:text-lg">
            Pagamentos recentes
          </h2>

          <p className="mt-1 text-sm text-(--color-text-secondary)">
            Últimos registros do caixa
          </p>
        </div>

        <span className="rounded-full bg-(--color-primary-soft) px-2.5 py-1 text-xs font-semibold text-(--color-primary)">
          {pagamentos.length}
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1 2xl:space-y-3">
        {isLoading ? (
          <div className="flex h-45 items-center justify-center text-sm font-semibold text-(--color-text-secondary)">
            Carregando dados...
          </div>
        ) : pagamentos.length > 0 ? (
          pagamentos.map((pagamento) => {
            const style = statusStyle[pagamento.status];
            const content = (
              <>
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--color-primary-soft) text-sm font-semibold text-(--color-primary)">
                    {getInitials(pagamento.cliente)}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-(--color-text-primary)">
                      {pagamento.cliente}
                    </p>

                    <p className="text-xs text-(--color-text-secondary)">
                      Ref. {pagamento.referencia}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: style.background,
                      color: style.color,
                    }}
                  >
                    {style.label}
                  </span>

                  <p className="mt-1 text-sm font-bold text-(--color-text-primary)">
                    {currencyFormatter.format(pagamento.valor)}
                  </p>
                </div>
              </>
            );
            const className =
              "flex w-full items-center justify-between gap-3 rounded-lg border border-(--color-border) bg-(--color-background) p-2.5 text-left no-underline transition-colors hover:bg-(--color-primary-soft)/30 focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] 2xl:p-3";

            return pagamento.to ? (
              <Link
                key={pagamento.id}
                to={pagamento.to}
                className={className}
                aria-label={`Abrir pagamento de ${pagamento.cliente}`}
              >
                {content}
              </Link>
            ) : (
              <div key={pagamento.id} className={className}>
                {content}
              </div>
            );
          })
        ) : (
          <div className="flex h-45 items-center justify-center text-sm font-semibold text-(--color-text-secondary)">
            Nenhum pagamento encontrado.
          </div>
        )}
      </div>
    </section>
  );
};
