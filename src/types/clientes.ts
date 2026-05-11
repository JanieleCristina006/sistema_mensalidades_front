export type StatusAssinatura = "ACTIVE" | "CANCELLED" | "OVERDUE" | "PENDING";

export type StatusAssinaturaFiltro =
  | StatusAssinatura
  | "SEM_ASSINATURA"
  | "todos";

export type Cliente = {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
};

export type AssinaturaCliente = {
  id: number;
  planoId: number;
  planoNome: string;
  dataInicio: string;
  status: StatusAssinatura;
};

export type PlanoAssinatura = {
  id: number;
  nome: string;
};

export type ClienteComStatusAssinatura = Cliente & {
  statusAssinatura: StatusAssinatura | null;
  assinaturas: AssinaturaCliente[];
};

export type NovoCliente = Omit<Cliente, "id">;
