export const formatarPrecoPlano = (preco: string) => {
  const valor = Number(preco);

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isNaN(valor) ? 0 : valor);
};

export const formatarDataPlano = (data: string) => {
  const dataPlano = new Date(data);

  if (Number.isNaN(dataPlano.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dataPlano);
};
