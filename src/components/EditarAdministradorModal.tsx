import { useEffect, useState, type FormEvent } from "react";
import { Check, Image, Pencil } from "lucide-react";

import type {
  Administrador,
  AdministradorFormData,
} from "../types/administradores";
import { editarAdministradorSchema } from "../schemas/formSchemas";
import { isGuestUser } from "../utils/authToken";
import { ensureCanMutate } from "../utils/guestAccess";

import { ModalActions } from "./ui/ModalActions";
import { ModalShell } from "./ui/ModalShell";

type EditarAdministradorModalProps = {
  administrador: Administrador;
  onClose: () => void;
  onSalvar: (
    administradorId: Administrador["id"],
    dados: AdministradorFormData,
  ) => Promise<void> | void;
};

export const EditarAdministradorModal = ({
  administrador,
  onClose,
  onSalvar,
}: EditarAdministradorModalProps) => {
  const isReadOnlyVisitor = isGuestUser();
  const [dadosAdministrador, setDadosAdministrador] =
    useState<AdministradorFormData>({
      avatar: administrador.avatar ?? "",
      email: administrador.email,
      nome: administrador.nome,
      senha: "",
    });

  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(
    administrador.avatar ?? "",
  );
  const isFormValid = editarAdministradorSchema.safeParse({
    email: dadosAdministrador.email,
    nome: dadosAdministrador.nome,
  }).success;

  useEffect(() => {
    if (!(dadosAdministrador.avatar instanceof File)) {
      setAvatarPreview(
        typeof dadosAdministrador.avatar === "string"
          ? dadosAdministrador.avatar
          : "",
      );
      return;
    }

    const previewUrl = URL.createObjectURL(dadosAdministrador.avatar);
    setAvatarPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [dadosAdministrador.avatar]);

  const setField = (field: keyof AdministradorFormData, value: string) => {
    setDadosAdministrador((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const setAvatar = (avatar?: File) => {
    setDadosAdministrador((prev) => ({
      ...prev,
      avatar,
    }));
  };

  const salvarAdministrador = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isFormValid || loading) return;

    if (!ensureCanMutate()) return;

    try {
      setLoading(true);

      await onSalvar(administrador.id, {
        avatar: dadosAdministrador.avatar,
        email: dadosAdministrador.email.trim(),
        nome: dadosAdministrador.nome.trim(),
      });

      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title="Editar administrador"
      titleId="editar-administrador-title"
      description={administrador.nome}
      icon={Pencil}
      onClose={onClose}
    >
      <form onSubmit={salvarAdministrador}>
        <div className="grid gap-4 p-3 sm:grid-cols-2 sm:gap-5 sm:p-5">
          <label className="flex cursor-pointer flex-col items-center gap-3 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">
              Foto de perfil
            </span>

            <input
              type="file"
              accept="image/*"
              onChange={(event) => setAvatar(event.target.files?.[0])}
              disabled={loading || isReadOnlyVisitor}
              className="sr-only"
            />

            <span className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-[var(--color-surface)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] shadow-lg ring-1 ring-[var(--color-border)] transition-transform hover:scale-[1.02] sm:h-28 sm:w-28">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Previa da foto de perfil"
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image className="h-8 w-8" aria-hidden="true" />
              )}
            </span>

            <span className="max-w-full truncate text-xs font-medium text-[var(--color-text-secondary)]">
              {dadosAdministrador.avatar instanceof File
                ? dadosAdministrador.avatar.name
                : "Trocar imagem"}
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
              value={dadosAdministrador.nome}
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
              value={dadosAdministrador.email}
              onChange={(event) => setField("email", event.target.value)}
              disabled={loading || isReadOnlyVisitor}
              className="h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </label>
        </div>

        <ModalActions
          confirmIcon={Check}
          confirmLabel={loading ? "Salvando..." : "Salvar alterações"}
          disabled={loading || isReadOnlyVisitor || !isFormValid}
          loading={loading}
          onCancel={onClose}
        />
      </form>
    </ModalShell>
  );
};
