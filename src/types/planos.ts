export type StatusPlano = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export type StatusPlanoFiltro = StatusPlano | "NULL" | "todos";

export type Plano = {
  atualizado_em: string;
  banner?: string;
  criado_em: string;
  descricao: string;
  id: number;
  nome: string;
  preco: string;
  status: StatusPlano | null;
};

export type NovoPlano = Omit<Plano, "id" | "criado_em" | "atualizado_em" | "banner"> & {
  banner?: string | File;
};
