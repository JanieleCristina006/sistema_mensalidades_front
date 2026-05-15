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
  danger: "bg-red-500/10 text-[var(--color-error)]",
  primary:
    "bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
  success: "bg-emerald-500/10 text-emerald-600",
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2D2A]/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={onClose}
    >
      <div
        className={`w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl ${maxWidthClasses[maxWidth]}`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--color-border)] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconToneClasses[iconTone]}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <h3
                id={titleId}
                className="text-base font-semibold text-[var(--color-text-primary)]"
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
            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};
