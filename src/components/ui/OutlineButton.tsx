import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import type { LucideIcon } from "lucide-react";

type OutlineButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
    icon?: LucideIcon;
  };

export const OutlineButton = ({
  children,
  className = "",
  icon: Icon,
  type = "button",
  ...props
}: OutlineButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      className={`flex h-10 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      {children}
    </button>
  );
};
