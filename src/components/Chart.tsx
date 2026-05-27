import { useMemo, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

export type RevenuePoint = {
  month: string;
  revenue: number;
};

type PeriodFilter = "3" | "6" | "12";

type GraficoProps = {
  data: RevenuePoint[];
  isLoading?: boolean;
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const Grafico = ({ data, isLoading = false }: GraficoProps) => {
  const [period, setPeriod] = useState<PeriodFilter>("6");

  const chartData = useMemo(
    () => (data.length > 0 ? data : [{ month: "-", revenue: 0 }]),
    [data],
  );

  const filteredData = useMemo(
    () => chartData.slice(-Number(period)),
    [chartData, period],
  );

  const options: ApexOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "Inter, sans-serif",
      foreColor: "var(--color-text-secondary)",
    },
    colors: ["var(--color-primary)"],
    dataLabels: {
      enabled: false,
    },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.28,
        opacityTo: 0.02,
        stops: [0, 90, 100],
      },
    },
    grid: {
      borderColor: "var(--color-border)",
      strokeDashArray: 4,
      padding: {
        left: 8,
        right: 8,
      },
    },
    stroke: {
      curve: "smooth",
      width: 3,
    },
    tooltip: {
      y: {
        formatter: (value) => currencyFormatter.format(value),
      },
    },
    xaxis: {
      categories: filteredData.map((item) => item.month),
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        formatter: (value) => `R$ ${Math.round(value / 1000)}k`,
      },
    },
  };

  const series = [
    {
      name: "Receita",
      data: filteredData.map((item) => item.revenue),
    },
  ];

  return (
    <section className="flex min-w-0 flex-col rounded-xl border border-(--color-border) bg-(--color-surface) p-4 shadow-sm xl:h-96 2xl:h-[28rem] 2xl:p-5">
      <div className="mb-3 flex shrink-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between 2xl:mb-5 2xl:gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-(--color-text-primary)">
            Receita mensal
          </h2>
          <p className="mt-1 text-sm text-(--color-text-secondary)">
            Evolucao da receita nos ultimos {period} meses
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-(--color-text-secondary)">
          Periodo
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as PeriodFilter)}
            className="h-9 rounded-lg border border-(--color-border) bg-(--color-background) px-3 text-sm font-semibold text-(--color-text-primary) outline-none transition-colors focus:border-(--color-primary)"
          >
            <option value="3">Ultimos 3 meses</option>
            <option value="6">Ultimos 6 meses</option>
            <option value="12">Ultimos 12 meses</option>
          </select>
        </label>
      </div>

      <div className="h-[240px] min-h-0 min-w-0 overflow-hidden md:h-[280px] xl:h-auto xl:flex-1">
        {isLoading ? (
          <div className="flex h-full items-center justify-center text-sm font-semibold text-(--color-text-secondary)">
            Carregando dados...
          </div>
        ) : (
          <Chart options={options} series={series} type="area" height="100%" />
        )}
      </div>
    </section>
  );
};
