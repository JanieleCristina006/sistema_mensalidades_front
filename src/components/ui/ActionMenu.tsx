import { MoreVertical } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type ActionMenuItem = {
  hidden?: boolean;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  tone?: "default" | "danger" | "success";
};

type ActionMenuProps = {
  ariaLabel: string;
  isOpen: boolean;
  items: ActionMenuItem[];
  menuClassName?: string;
  onToggle: () => void;
};

const itemToneClasses: Record<
  NonNullable<ActionMenuItem["tone"]>,
  string
> = {
  danger:
    "text-[var(--color-error)] hover:bg-red-500/10",
  default:
    "text-[var(--color-text-primary)] hover:bg-[var(--color-background)]",
  success:
    "text-emerald-600 hover:bg-emerald-500/10",
};

export const ActionMenu = ({
  ariaLabel,
  isOpen,
  items,
  menuClassName = "w-48",
  onToggle,
}: ActionMenuProps) => {
  const visibleItems = items.filter((item) => !item.hidden);

  return (
    <div
      className="relative inline-block"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        onClick={onToggle}
        className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
      >
        <MoreVertical className="h-4 w-4" aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          className={`absolute right-0 z-20 mt-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-sm shadow-lg ${menuClassName}`}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const tone = item.tone ?? "default";

            return (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${itemToneClasses[tone]}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
