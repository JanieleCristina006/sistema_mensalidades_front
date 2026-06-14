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
      className="min-w-0 space-y-3 p-3 sm:space-y-4 sm:p-4 2xl:space-y-6 2xl:p-6"
      aria-label={ariaLabel ?? title}
    >
      <div className="min-w-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm sm:rounded-2xl">
        <div className="flex flex-col gap-3 border-b border-[var(--color-border)] p-3 sm:p-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
              {title}
            </h2>

            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              {description}
            </p>
          </div>

          {toolbar && (
            <div className="flex w-full min-w-0 flex-col gap-3 xl:w-auto xl:flex-row xl:items-center">
              {toolbar}
            </div>
          )}
        </div>

        {children}

        {footer && (
          <div className="flex flex-col gap-3 border-t border-[var(--color-border)] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
            {footer}
          </div>
        )}
      </div>
    </section>
  );
};
