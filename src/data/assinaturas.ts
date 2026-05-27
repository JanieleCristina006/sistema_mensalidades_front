import type { Assinatura } from "../types/assinaturas";
import type { PlanoAssinatura } from "../types/assinaturas";

export const clientesAssinaturaMock = [
  { id: 1, nome: "Janiele Cristina", email: "janiele@email.com" },
  { id: 2, nome: "Maria Santos", email: "maria@email.com" },
  { id: 3, nome: "Pedro Oliveira", email: "pedro@email.com" },
];

export const planosAssinaturaMock: PlanoAssinatura[] = [
  { id: 1, nome: "Plano Mensal", preco: "49.9" },
  { id: 2, nome: "Plano Trimestral", preco: "129.9" },
  { id: 3, nome: "Plano Anual", preco: "399.9" },
];

export const assinaturasMock: Assinatura[] = [
  {
    atualizado_em: "2026-05-01T10:00:00.000Z",
    client_id: 1,
    client: {
      id: 1,
      nome: "Janiele Cristina",
      email: "janiele@email.com",
    },
    criado_em: "2026-05-01T10:00:00.000Z",
    data_inicio: "2026-05-01T10:00:00.000Z",
    data_ultimo_pagamento: "2026-05-01T10:00:00.000Z",
    id: 1,
    plano_id: 1,
    plano: {
      id: 1,
      nome: "Plano Mensal",
      preco: "49.9",
    },
    proximo_vencimento: "2026-06-01T10:00:00.000Z",
    status: "ACTIVE",
  },
  {
    atualizado_em: "2026-04-15T10:00:00.000Z",
    client_id: 1,
    client: {
      id: 1,
      nome: "Janiele Cristina",
      email: "janiele@email.com",
    },
    criado_em: "2026-04-15T10:00:00.000Z",
    data_inicio: "2026-04-15T10:00:00.000Z",
    data_ultimo_pagamento: null,
    id: 2,
    plano_id: 2,
    plano: {
      id: 2,
      nome: "Plano Trimestral",
      preco: "129.9",
    },
    proximo_vencimento: "2026-05-15T10:00:00.000Z",
    status: "PENDING",
  },
  {
    atualizado_em: "2026-05-03T10:00:00.000Z",
    client_id: 2,
    client: {
      id: 2,
      nome: "Maria Santos",
      email: "maria@email.com",
    },
    criado_em: "2026-02-03T10:00:00.000Z",
    data_inicio: "2026-02-03T10:00:00.000Z",
    data_ultimo_pagamento: "2026-04-03T10:00:00.000Z",
    id: 3,
    plano_id: 3,
    plano: {
      id: 3,
      nome: "Plano Anual",
      preco: "399.9",
    },
    proximo_vencimento: "2026-05-03T10:00:00.000Z",
    status: "OVERDUE",
  },
  {
    atualizado_em: "2026-05-12T10:00:00.000Z",
    client_id: 3,
    client: {
      id: 3,
      nome: "Pedro Oliveira",
      email: "pedro@email.com",
    },
    criado_em: "2026-01-12T10:00:00.000Z",
    data_inicio: "2026-01-12T10:00:00.000Z",
    data_ultimo_pagamento: "2026-03-12T10:00:00.000Z",
    id: 4,
    plano_id: 1,
    plano: {
      id: 1,
      nome: "Plano Mensal",
      preco: "49.9",
    },
    proximo_vencimento: null,
    status: "CANCELLED",
  },
];
