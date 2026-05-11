export type StatusPlano = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export type StatusPlanoFiltro = StatusPlano | "NULL" | "todos";

export type Plano = {
  id: number;
  banner: string;
  nome: string;
  descricao: string;
  preco: string;
  status: StatusPlano | null;
  criado_em: string;
  atualizado_em: string;
};

export type NovoPlano = Omit<Plano, "id" | "criado_em" | "atualizado_em">;
