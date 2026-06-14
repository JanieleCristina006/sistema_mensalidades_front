import { MoreVertical } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Tooltip } from "./Tooltip";

export type ActionMenuItem = {
  disabled?: boolean;
  disabledReason?: string;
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
  tooltipLabel?: string;
};

const itemToneClasses: Record<
  NonNullable<ActionMenuItem["tone"]>,
  string
> = {
  danger:
    "text-[var(--color-error)] hover:bg-[color-mix(in_srgb,var(--color-error)_10%,transparent)]",
  default:
    "text-[var(--color-text-primary)] hover:bg-[var(--color-background)]",
  success:
    "text-[var(--color-success)] hover:bg-[color-mix(in_srgb,var(--color-success)_10%,transparent)]",
};

export const ActionMenu = ({
  ariaLabel,
  isOpen,
  items,
  menuClassName = "w-48",
  onToggle,
  tooltipLabel = "Ações",
}: ActionMenuProps) => {
  const visibleItems = items.filter((item) => !item.hidden);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);

  const updateMenuPosition = useCallback(() => {
    const button = buttonRef.current;
    const menu = menuRef.current;

    if (!button || !menu) {
      return;
    }

    const buttonRect = button.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();
    const viewportPadding = 8;
    const gap = 8;

    const maxLeft = window.innerWidth - menuRect.width - viewportPadding;
    const left = Math.max(
      viewportPadding,
      Math.min(buttonRect.right - menuRect.width, maxLeft),
    );

    const shouldOpenAbove =
      buttonRect.bottom + gap + menuRect.height >
        window.innerHeight - viewportPadding &&
      buttonRect.top - gap - menuRect.height >= viewportPadding;

    const top = shouldOpenAbove
      ? buttonRect.top - menuRect.height - gap
      : buttonRect.bottom + gap;

    setMenuPosition({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) {
      setMenuPosition(null);
      return;
    }

    const animationFrame = window.requestAnimationFrame(updateMenuPosition);

    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [isOpen, menuClassName, updateMenuPosition, visibleItems.length]);

  const menu =
    isOpen &&
    createPortal(
      <div
        ref={menuRef}
        role="menu"
        style={{
          left: menuPosition?.left ?? 0,
          top: menuPosition?.top ?? 0,
          visibility: menuPosition ? "visible" : "hidden",
        }}
        className={`fixed z-50 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-sm shadow-lg ${menuClassName}`}
        onClick={(event) => event.stopPropagation()}
      >
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const tone = item.tone ?? "default";
          const isDisabled = Boolean(item.disabled);

          return (
            <button
              key={item.label}
              type="button"
              disabled={isDisabled}
              title={isDisabled ? item.disabledReason : undefined}
              role="menuitem"
              onClick={() => {
                onToggle();
                item.onClick();
              }}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${
                isDisabled
                  ? "cursor-not-allowed text-[var(--color-text-secondary)] opacity-50"
                  : itemToneClasses[tone]
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>,
      document.body,
    );

  return (
    <div
      className="relative inline-block"
      onClick={(event) => event.stopPropagation()}
    >
      <Tooltip content={tooltipLabel} side="left" disabled={isOpen}>
        <button
          ref={buttonRef}
          type="button"
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          onClick={onToggle}
          className="rounded-lg p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-background)] hover:text-[var(--color-text-primary)]"
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      </Tooltip>

      {menu}
    </div>
  );
};
