export type Administrador = {
  avatar?: string | null;
  criadoEm: string;
  email: string;
  id: number | string;
  nome: string;
  role?: string | null;
};

export type AdministradorFormData = {
  avatar?: File | string;
  email: string;
  nome: string;
  senha?: string;
};
