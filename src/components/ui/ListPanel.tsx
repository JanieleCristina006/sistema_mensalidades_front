import type { ReactNode } from "react";

type ListPanelProps = {
  ariaLabel?: string;
  children: ReactNode;
  description: string;
  footer?: ReactNode;
  title: string;
  toolbar?: ReactNode;
};

export const ListPanel = ({
  ariaLabel,
  children,
  description,
  footer,
  title,
  toolbar,
}: ListPanelProps) => {
  return (
    <section
      className="space-y-4 p-4 2xl:space-y-6 2xl:p-6"
      aria-label={ariaLabel ?? title}
    >
      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              {title}
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {description}
            </p>
          </div>

          {toolbar && (
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              {toolbar}
            </div>
          )}
        </div>

        {children}

        {footer && (
          <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
};
