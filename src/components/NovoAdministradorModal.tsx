import { useEffect, useState, type FormEvent } from "react";
import { Check, Eye, EyeOff, Image, ShieldPlus } from "lucide-react";
import { toast } from "react-toastify";

import { novoAdministradorSchema } from "../schemas/formSchemas";
import type { AdministradorFormData } from "../types/administradores";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";

import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type NovoAdministradorModalProps = {
  onClose: () => void;
  onSalvar: (dados: AdministradorFormData) => Promise<void> | void;
};

const administradorInicial: AdministradorFormData = {
  email: "",
  nome: "",
  senha: "",
};

export const NovoAdministradorModal = ({
  onClose,
  onSalvar,
}: NovoAdministradorModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [administrador, setAdministrador] =
    useState<AdministradorFormData>(administradorInicial);
  const [loading, setLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState("");
  const isFormValid =
    novoAdministradorSchema.safeParse(administrador).success;

  useEffect(() => {
    if (!(administrador.avatar instanceof File)) {
      setAvatarPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(administrador.avatar);
    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [administrador.avatar]);

  const setField = (field: keyof AdministradorFormData, value: string) => {
    setAdministrador((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const setAvatar = (avatar?: File) => {
    setAdministrador((prev) => ({
      ...prev,
      avatar,
    }));
  };

  const salvarAdministrador = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || loading) return;

    if (!ensureCanMutate()) return;

    if (!administrador.senha?.trim()) {
      toast.error("Informe uma senha para o administrador.");
      return;
    }

    if (!(administrador.avatar instanceof File)) {
      toast.error("Selecione uma imagem para o avatar.");
      return;
    }

    try {
      setLoading(true);

      await onSalvar({
        avatar: administrador.avatar,
        email: administrador.email.trim(),
        nome: administrador.nome.trim(),
        senha: administrador.senha.trim(),
      });

      setAdministrador(administradorInicial);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Novo administrador"
      titleId="novo-administrador-title"
      description="Cadastre um acesso administrativo"
      icon={ShieldPlus}
      onClose={onClose}
    >
      <form onSubmit={salvarAdministrador}>
        <div className="grid gap-4 p-3 sm:grid-cols-2 sm:gap-5 sm:p-5">
          <label className="flex cursor-pointer flex-col items-center gap-3 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Foto de perfil
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="file"
              required
              accept="image/*"
              onChange={(event) => setAvatar(event.target.files?.[0])}
              disabled={loading || isReadOnlyVisitor}
              className="sr-only"
            />

            <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--color-surface)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] shadow-lg ring-1 ring-[var(--color-border)] transition-transform hover:scale-[1.02] sm:h-28 sm:w-28">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Previa da foto escolhida"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image className="h-8 w-8" aria-hidden="true" />
              )}
            </span>

            <span className="max-w-full truncate text-xs font-medium text-[var(--color-text-secondary)]">
              {administrador.avatar instanceof File
                ? administrador.avatar.name
                : "Escolher imagem"}
            </span>
          </label>

          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Nome completo
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="text"
              required
              value={administrador.nome}
              onChange={(event) => setField("nome", event.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Email
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <input
              type="email"
              required
              value={administrador.email}
              onChange={(event) => setField("email", event.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>

          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Senha
              <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                *
              </span>
            </span>

            <div className="relative">
              <input
                type={mostrarSenha ? "text" : "password"}
                required
                value={administrador.senha}
                onChange={(event) => setField("senha", event.target.value)}
                disabled={loading || isReadOnlyVisitor}
                className="h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 pr-12 text-sm outline-none focus:border-[var(--color-primary)]"
              />

              <button
                type="button"
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                title={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                onClick={() => setMostrarSenha((valor) => !valor)}
                disabled={loading || isReadOnlyVisitor}
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </label>
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel={loading ? "Salvando..." : "Salvar administrador"}
          disabled={loading || isReadOnlyVisitor || !isFormValid}
          loading={loading}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
