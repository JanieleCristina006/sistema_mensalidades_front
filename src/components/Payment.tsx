type Pagamento = {
  nome: string;
  iniciais: string;
  data: string;
  status: "pago" | "pendente" | "falhou";
  valor: string;
};

const pagamentos: Pagamento[] = [
  {
    nome: "Joao Silva",
    iniciais: "JS",
    data: "14/06/2024",
    status: "pago",
    valor: "R$ 99,90",
  },
  {
    nome: "Maria Santos",
    iniciais: "MS",
    data: "19/06/2024",
    status: "pago",
    valor: "R$ 199,90",
  },
  {
    nome: "Pedro Oliveira",
    iniciais: "PO",
    data: "09/07/2024",
    status: "pendente",
    valor: "R$ 49,90",
  },
  {
    nome: "Ana Costa",
    iniciais: "AC",
    data: "04/06/2024",
    status: "falhou",
    valor: "R$ 99,90",
  },
  {
    nome: "Carlos Lima",
    iniciais: "CL",
    data: "30/06/2024",
    status: "pago",
    valor: "R$ 49,90",
  },
];

const statusStyle = {
  pago: {
    label: "Pago",
    background: "rgb(34 197 94 / 0.12)",
    color: "var(--color-success)",
  },
  pendente: {
    label: "Pendente",
    background: "rgb(245 158 11 / 0.14)",
    color: "var(--color-warning)",
  },
  falhou: {
    label: "Falhou",
    background: "rgb(239 68 68 / 0.12)",
    color: "var(--color-error)",
  },
};

export const PagamentosRecentes = () => {
  return (
    <section className="h-full rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 shadow-sm 2xl:p-5">
  
  <div className="mb-3 flex items-start justify-between gap-3 2xl:mb-5">
    
    <div>
      <h2 className="text-base font-semibold text-(--color-text-primary) 2xl:text-lg">
        Pagamentos Recentes
      </h2>

      <p className="mt-1 text-sm text-(--color-text-secondary)">
        Últimos pagamentos registrados no sistema
      </p>
    </div>

    <select
      className="rounded-xl border border-(--color-border) bg-(--color-background) px-3 py-2 text-sm text-(--color-text-primary) outline-none transition-colors focus:border-(--color-primary)"
    >
      <option>Últimos 10</option>
      <option>Últimos 15</option>
      <option>Últimos 30</option>
    </select>
  </div>

  <div className="flex flex-col gap-2 2xl:gap-3">
    {pagamentos.map((pagamento) => {
      const style = statusStyle[pagamento.status];

      return (
        <div
          key={`${pagamento.nome}-${pagamento.data}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-(--color-border) bg-(--color-background) p-2.5 transition-colors hover:bg-(--color-primary-soft)/30 2xl:p-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--color-primary-soft) text-sm font-semibold text-(--color-primary) 2xl:h-10 2xl:w-10">
              {pagamento.iniciais}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-(--color-text-primary)">
                {pagamento.nome}
              </p>

              <p className="text-xs text-(--color-text-secondary)">
                {pagamento.data}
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
              {pagamento.valor}
            </p>
          </div>
        </div>
      );
    })}
  </div>
</section>
  );
};
