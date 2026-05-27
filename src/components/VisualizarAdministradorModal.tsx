import { useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";

import type { Administrador } from "../types/administradores";

import { AvatarInitials } from "./ui/AvatarInitials";
import { ModalShell } from "./ui/ModalShell";

type VisualizarAdministradorModalProps = {
  administrador: Administrador;
  onClose: () => void;
};

export const VisualizarAdministradorModal = ({
  administrador,
  onClose,
}: VisualizarAdministradorModalProps) => {
  const [avatarError, setAvatarError] = useState(false);
  const role =
    administrador.role?.toUpperCase() === "ADMIN"
      ? "Administrador"
      : administrador.role || "Administrador";

  return (
    <ModalShell
      title="Detalhes do administrador"
      titleId="visualizar-administrador-title"
      description={administrador.email}
      icon={ShieldCheck}
      maxWidth="xl"
      onClose={onClose}
    >
      <div className="p-3 sm:p-6">
        <section className="flex flex-col items-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-5 text-center sm:px-5 sm:py-7">
          {administrador.avatar && !avatarError ? (
            <img
              src={administrador.avatar}
              alt={administrador.nome}
              onError={() => setAvatarError(true)}
              className="h-24 w-24 rounded-full border-4 border-[var(--color-surface)] bg-[var(--color-surface)] object-cover shadow-lg sm:h-28 sm:w-28"
            />
          ) : (
            <AvatarInitials
              name={administrador.nome}
              className="h-24 w-24 text-2xl sm:h-28 sm:w-28 sm:text-3xl"
            />
          )}

          <p className="mt-4 max-w-full break-words text-xl font-bold text-[var(--color-text-primary)] sm:text-2xl">
            {administrador.nome}
          </p>

          <div className="mt-2 flex max-w-full items-center justify-center gap-2 text-sm text-[var(--color-text-secondary)]">
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{administrador.email}</span>
          </div>

          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--color-primary)_22%,transparent)] bg-[var(--color-primary-soft)] px-3 py-1.5 text-sm font-semibold text-[var(--color-primary)]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {role}
          </div>
        </section>
      </div>

      <div className="flex border-t border-[var(--color-border)] p-3 sm:justify-end sm:p-4">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-full items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] sm:w-auto"
        >
          Fechar
        </button>
      </div>
    </ModalShell>
  );
};
