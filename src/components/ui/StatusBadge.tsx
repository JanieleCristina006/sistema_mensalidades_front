import type { CSSProperties } from "react";

type StatusBadgeProps = {
  className?: string;
  label: string;
  style?: CSSProperties;
};

export const StatusBadge = ({
  className = "",
  label,
  style,
}: StatusBadgeProps) => {
  return (
    <span
      className={`inline-flex max-w-full items-center overflow-hidden rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
      style={style}
    >
      <span className="truncate whitespace-nowrap">{label}</span>
    </span>
  );
};
