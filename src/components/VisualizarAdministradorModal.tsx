import { useState } from "react";
import { ShieldCheck } from "lucide-react";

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

          <dl className="mt-5 grid w-full gap-3 text-left sm:grid-cols-2">
            <InfoItem
              label="Administrador"
              value={administrador.nome}
            />

            <InfoItem
              label="Email"
              value={administrador.email}
            />

            <InfoItem
              label="Criado em"
              value={administrador.criadoEm}
            />

            <InfoItem
              label="Permissao"
              value={role}
            />
          </dl>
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

type InfoItemProps = {
  label: string;
  value: string;
};

const InfoItem = ({ label, value }: InfoItemProps) => (
  <div className="min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:p-4">
    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-secondary)]">
      {label}
    </dt>

    <dd className="mt-2 break-words text-sm font-semibold text-[var(--color-text-primary)]">
      {value || "-"}
    </dd>
  </div>
);
