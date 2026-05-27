import type { ButtonHTMLAttributes } from "react";
import type { LucideIcon } from "lucide-react";
import { Spinner } from "../Spnnier";

type ModalActionsProps = {
  cancelLabel?: string;
  confirmIcon?: LucideIcon;
  confirmLabel: string;
  confirmTone?: "primary" | "danger" | "success";
  confirmType?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  disabled?: boolean;
  loading?: boolean;
  onCancel: () => void;
  onConfirm?: () => void;
};

const confirmToneClasses: Record<
  NonNullable<ModalActionsProps["confirmTone"]>,
  string
> = {
  danger: "bg-[var(--color-error)] hover:brightness-95",
  primary:
    "bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)]",
  success: "bg-[var(--color-success)] hover:brightness-95",
};

export const ModalActions = ({
  cancelLabel = "Cancelar",
  confirmIcon: ConfirmIcon,
  confirmLabel,
  confirmTone = "primary",
  confirmType = "submit",
  disabled,
  loading = false,
  onCancel,
  onConfirm,
}: ModalActionsProps) => {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] p-3 sm:flex-row sm:justify-end sm:p-4">
      <button
        type="button"
        onClick={onCancel}
        className="flex min-h-10 w-full items-center justify-center rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] sm:w-auto"
      >
        {cancelLabel}
      </button>

      <button
        type={confirmType}
        disabled={disabled}
        onClick={onConfirm}
        className={`flex min-h-10 w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${confirmToneClasses[confirmTone]}`}
      >
        {loading ? (
          <Spinner color="currentColor" size={16} stroke={3} />
        ) : ConfirmIcon ? (
          <ConfirmIcon className="h-4 w-4" aria-hidden="true" />
        ) : null}
        {confirmLabel}
      </button>
    </div>
  );
};
