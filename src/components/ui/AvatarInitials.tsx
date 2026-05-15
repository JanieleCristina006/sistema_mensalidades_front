type AvatarInitialsProps = {
  className?: string;
  name: string;
};

export const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export const AvatarInitials = ({
  className = "",
  name,
}: AvatarInitialsProps) => {
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-sm font-bold text-[var(--color-primary)] ${className}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  );
};
