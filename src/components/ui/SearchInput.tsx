import type { InputHTMLAttributes } from "react";
import { Search } from "lucide-react";

type SearchInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  containerClassName?: string;
};

export const SearchInput = ({
  className = "",
  containerClassName = "min-w-0 w-full xl:w-72",
  ...props
}: SearchInputProps) => {
  return (
    <div className={`relative ${containerClassName}`}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
        aria-hidden="true"
      />

      <input
        {...props}
        type="text"
        className={`h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] pl-9 pr-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-primary)] ${className}`}
      />
    </div>
  );
};
