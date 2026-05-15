import type { Assinatura } from "../types/assinaturas";
import type { PlanoAssinatura } from "../types/clientes";

export const clientesAssinaturaMock = [
  { id: 1, nome: "Janiele Cristina" },
  { id: 2, nome: "Maria Santos" },
  { id: 3, nome: "Pedro Oliveira" },
];

export const planosAssinaturaMock: PlanoAssinatura[] = [
  { id: 1, nome: "Plano Mensal" },
  { id: 2, nome: "Plano Trimestral" },
  { id: 3, nome: "Plano Anual" },
];

export const assinaturasMock: Assinatura[] = [
  {
    atualizado_em: "2026-05-01T10:00:00.000Z",
    cliente_id: 1,
    clienteNome: "Janiele Cristina",
    criado_em: "2026-05-01T10:00:00.000Z",
    data_inicio: "2026-05-01T10:00:00.000Z",
    data_ultimo_pagamento: "2026-05-01T10:00:00.000Z",
    id: 1,
    plano_id: 1,
    planoNome: "Plano Mensal",
    planoPreco: 49.9,
    proximo_vencimento: "2026-06-01T10:00:00.000Z",
    status: "ACTIVE",
  },
  {
    atualizado_em: "2026-04-15T10:00:00.000Z",
    cliente_id: 1,
    clienteNome: "Janiele Cristina",
    criado_em: "2026-04-15T10:00:00.000Z",
    data_inicio: "2026-04-15T10:00:00.000Z",
    data_ultimo_pagamento: null,
    id: 2,
    plano_id: 2,
    planoNome: "Plano Trimestral",
    planoPreco: 129.9,
    proximo_vencimento: "2026-05-15T10:00:00.000Z",
    status: "PENDING",
  },
  {
    atualizado_em: "2026-05-03T10:00:00.000Z",
    cliente_id: 2,
    clienteNome: "Maria Santos",
    criado_em: "2026-02-03T10:00:00.000Z",
    data_inicio: "2026-02-03T10:00:00.000Z",
    data_ultimo_pagamento: "2026-04-03T10:00:00.000Z",
    id: 3,
    plano_id: 3,
    planoNome: "Plano Anual",
    planoPreco: 399.9,
    proximo_vencimento: "2026-05-03T10:00:00.000Z",
    status: "OVERDUE",
  },
  {
    atualizado_em: "2026-05-12T10:00:00.000Z",
    cliente_id: 3,
    clienteNome: "Pedro Oliveira",
    criado_em: "2026-01-12T10:00:00.000Z",
    data_inicio: "2026-01-12T10:00:00.000Z",
    data_ultimo_pagamento: "2026-03-12T10:00:00.000Z",
    id: 4,
    plano_id: 1,
    planoNome: "Plano Mensal",
    planoPreco: 49.9,
    proximo_vencimento: null,
    status: "CANCELLED",
  },
];
