import { ChevronDown, SlidersHorizontal } from "lucide-react";

export type FilterOption<TValue extends string> = {
  label: string;
  value: TValue;
};

type FilterSelectProps<TValue extends string> = {
  ariaLabel: string;
  className?: string;
  onChange: (value: TValue) => void;
  options: FilterOption<TValue>[];
  value: TValue;
};

export const FilterSelect = <TValue extends string,>({
  ariaLabel,
  className = "w-full xl:w-48",
  onChange,
  options,
  value,
}: FilterSelectProps<TValue>) => {
  return (
    <div className={`relative ${className}`}>
      <SlidersHorizontal
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
        aria-hidden="true"
      />

      <select
        value={value}
        onChange={(event) => onChange(event.target.value as TValue)}
        className="h-10 w-full appearance-none rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] pl-9 pr-9 text-sm font-semibold text-[var(--color-text-primary)] shadow-sm outline-none transition-colors hover:border-[var(--color-primary-soft)] focus:border-[var(--color-primary)]"
        aria-label={ariaLabel}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
        aria-hidden="true"
      />
    </div>
  );
};
