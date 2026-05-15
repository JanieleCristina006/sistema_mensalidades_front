import type { ButtonHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";

type ModalActionsProps = {
  cancelLabel?: string;
  confirmIcon?: LucideIcon;
  confirmLabel: string;
  confirmTone?: "primary" | "danger" | "success";
  confirmType?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  disabled?: boolean;
  onCancel: () => void;
  onConfirm?: () => void;
};

const confirmToneClasses: Record<
  NonNullable<ModalActionsProps["confirmTone"]>,
  string
> = {
  danger: "bg-[var(--color-error)] hover:bg-red-700",
  primary:
    "bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)]",
  success: "bg-emerald-600 hover:bg-emerald-700",
};

export const ModalActions = ({
  cancelLabel = "Cancelar",
  confirmIcon: ConfirmIcon,
  confirmLabel,
  confirmTone = "primary",
  confirmType = "submit",
  disabled,
  onCancel,
  onConfirm,
}: ModalActionsProps) => {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        className="flex h-10 items-center justify-center rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
      >
        {cancelLabel}
      </button>

      <button
        type={confirmType}
        disabled={disabled}
        onClick={onConfirm}
        className={`flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${confirmToneClasses[confirmTone]}`}
      >
        {ConfirmIcon && (
          <ConfirmIcon className="h-4 w-4" aria-hidden="true" />
        )}
        {confirmLabel}
      </button>
    </div>
  );
};
