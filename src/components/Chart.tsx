import { useMemo, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

type PeriodFilter = "3" | "6" | "12";

const revenueData = [
  { month: "Jun", revenue: 5200 },
  { month: "Jul", revenue: 6100 },
  { month: "Ago", revenue: 5900 },
  { month: "Set", revenue: 6800 },
  { month: "Out", revenue: 7300 },
  { month: "Nov", revenue: 7100 },
  { month: "Dez", revenue: 7900 },
  { month: "Jan", revenue: 8200 },
  { month: "Fev", revenue: 7800 },
  { month: "Mar", revenue: 8600 },
  { month: "Abr", revenue: 9100 },
  { month: "Mai", revenue: 9800 },
];

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export const Grafico = () => {
  const [period, setPeriod] = useState<PeriodFilter>("6");

  const filteredData = useMemo(
    () => revenueData.slice(-Number(period)),
    [period]
  );

  const options: ApexOptions = {
    chart: {
      type: "area",
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: "Inter, sans-serif",
      foreColor: "#6B7C77",
    },
    colors: ["#2E7D5A"],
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
      borderColor: "#E0E5E3",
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
    <section className="rounded-2xl border border-(--color-border) bg-(--color-surface) p-4 shadow-sm 2xl:p-5">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between 2xl:mb-5 2xl:gap-4">
        <div>
          <h2 className="text-lg font-semibold text-(--color-text-primary)">
            Receita Mensal
          </h2>
          <p className="mt-1 text-sm text-(--color-text-secondary)">
            Evolução da receita nos últimos {period} meses
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-(--color-text-secondary)">
          Período
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value as PeriodFilter)}
            className="h-9 rounded-lg border border-(--color-border) bg-(--color-background) px-3 text-sm font-semibold text-(--color-text-primary) outline-none transition-colors focus:border-(--color-primary)"
          >
            <option value="3">Últimos 3 meses</option>
            <option value="6">Últimos 6 meses</option>
            <option value="12">Últimos 12 meses</option>
          </select>
        </label>
      </div>

      <div className="h-[220px] md:h-[240px] xl:h-[260px] 2xl:h-[320px]">
        <Chart options={options} series={series} type="area" height="100%" />
      </div>
    </section>
  );
};
