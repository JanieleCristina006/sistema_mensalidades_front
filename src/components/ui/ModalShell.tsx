import type { ReactNode } from "react";
import { X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type ModalShellProps = {
  children: ReactNode;
  description?: ReactNode;
  icon: LucideIcon;
  iconTone?: "primary" | "danger" | "success";
  maxWidth?: "md" | "xl" | "2xl";
  onClose: () => void;
  title: string;
  titleId: string;
};

const maxWidthClasses: Record<
  NonNullable<ModalShellProps["maxWidth"]>,
  string
> = {
  "2xl": "max-w-2xl",
  md: "max-w-md",
  xl: "max-w-xl",
};

const iconToneClasses: Record<
  NonNullable<ModalShellProps["iconTone"]>,
  string
> = {
  danger:
    "bg-[color-mix(in_srgb,var(--color-error)_12%,transparent)] text-[var(--color-error)]",
  primary:
    "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
  success:
    "bg-[color-mix(in_srgb,var(--color-success)_12%,transparent)] text-[var(--color-success)]",
};

export const ModalShell = ({
  children,
  description,
  icon: Icon,
  iconTone = "primary",
  maxWidth = "2xl",
  onClose,
  title,
  titleId,
}: ModalShellProps) => {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[rgba(8,13,20,0.62)] p-2 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={onClose}
    >
      <div
        className={`flex max-h-[calc(100dvh-1rem)] w-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl sm:max-h-[calc(100dvh-2rem)] ${maxWidthClasses[maxWidth]}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] p-3 sm:gap-4 sm:p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10 ${iconToneClasses[iconTone]}`}
            >
              <Icon className="h-[1.125rem] w-[1.125rem] sm:h-5 sm:w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h3
                id={titleId}
                className="truncate text-base font-semibold text-[var(--color-text-primary)]"
              >
                {title}
              </h3>

              {description && (
                <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
                  {description}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar modal"
            onClick={onClose}
            className="shrink-0 rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};
