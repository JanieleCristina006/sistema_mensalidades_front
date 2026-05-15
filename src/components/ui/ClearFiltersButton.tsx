import { X } from "lucide-react";

type ClearFiltersButtonProps = {
  children?: string;
  onClick: () => void;
};

export const ClearFiltersButton = ({
  children = "Limpar",
  onClick,
}: ClearFiltersButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] px-3 text-sm font-semibold text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-background)]"
    >
      <X className="h-4 w-4" aria-hidden="true" />
      {children}
    </button>
  );
};
