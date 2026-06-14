import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CreditCard,
  DollarSign,
  PackageCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Tooltip } from "./ui/Tooltip";

type CardTone = "primary" | "success" | "warning" | "info" | "plans";

type CardProps = {
  title: string;
  value: ReactNode;
  description?: string;
  tone?: CardTone;
  to?: string;
};

const toneStyles: Record<
  CardTone,
  {
    gradient: string;
    glow: string;
    iconBg: string;
    iconColor: string;
    icon: ReactNode;
  }
> = {
  primary: {
    gradient: "linear-gradient(135deg, #1B5B52 0%, #102A2D 100%)",
    glow: "rgba(99, 215, 198, 0.24)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#E7FBF7",
    icon: <Users size={18} strokeWidth={2.2} />,
  },
  success: {
    gradient: "linear-gradient(135deg, #2F7668 0%, #174E46 100%)",
    glow: "rgba(72, 199, 142, 0.24)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#ECFFF8",
    icon: <CreditCard size={18} strokeWidth={2.2} />,
  },
  warning: {
    gradient: "linear-gradient(135deg, #C79A3B 0%, #8A611F 100%)",
    glow: "rgba(226, 180, 75, 0.26)",
    iconBg: "rgba(255,255,255,0.16)",
    iconColor: "#FFF7E6",
    icon: <AlertCircle size={18} strokeWidth={2.2} />,
  },
  info: {
    gradient: "linear-gradient(135deg, #476F9E 0%, #223D61 100%)",
    glow: "rgba(124, 167, 217, 0.24)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#EEF6FF",
    icon: <DollarSign size={18} strokeWidth={2.2} />,
  },
  plans: {
    gradient: "linear-gradient(135deg, #4F6F52 0%, #1F3D2D 100%)",
    glow: "rgba(134, 190, 121, 0.24)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#F0FFF0",
    icon: <PackageCheck size={18} strokeWidth={2.2} />,
  },
};

const hasOverflow = (element: HTMLElement | null) =>
  Boolean(
    element &&
      (element.scrollWidth > element.clientWidth ||
        element.scrollHeight > element.clientHeight),
  );

export const Card = ({
  title,
  value,
  description,
  tone = "primary",
  to,
}: CardProps) => {
  const colors = toneStyles[tone];
  const titleRef = useRef<HTMLParagraphElement>(null);
  const descriptionRef = useRef<HTMLSpanElement>(null);
  const valueRef = useRef<HTMLHeadingElement>(null);
  const [truncatedFields, setTruncatedFields] = useState({
    description: false,
    title: false,
    value: false,
  });
  const isTextValue = typeof value === "string" || typeof value === "number";

  const updateTruncation = useCallback(() => {
    const nextTruncatedFields = {
      description: hasOverflow(descriptionRef.current),
      title: hasOverflow(titleRef.current),
      value: hasOverflow(valueRef.current),
    };

    setTruncatedFields((currentFields) =>
      currentFields.description === nextTruncatedFields.description &&
      currentFields.title === nextTruncatedFields.title &&
      currentFields.value === nextTruncatedFields.value
        ? currentFields
        : nextTruncatedFields,
    );
  }, []);

  useLayoutEffect(() => {
    updateTruncation();

    const elements = [
      titleRef.current,
      descriptionRef.current,
      valueRef.current,
    ].filter((element): element is HTMLElement => Boolean(element));

    if (elements.length === 0 || typeof ResizeObserver === "undefined") {
      return;
    }

    const resizeObserver = new ResizeObserver(updateTruncation);
    elements.forEach((element) => resizeObserver.observe(element));

    return () => resizeObserver.disconnect();
  }, [description, title, updateTruncation, value]);

  const cardClassName =
    "group relative block min-h-25 min-w-0 overflow-hidden rounded-xl px-4 py-3 text-left no-underline shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:ring-offset-2 focus:ring-offset-[var(--color-background)]";
  const cardStyle = {
    background: colors.gradient,
  };
  const hasCardTooltip =
    truncatedFields.description ||
    truncatedFields.title ||
    truncatedFields.value;
  const tooltipContent = hasCardTooltip ? (
    <div className="space-y-1 text-left">
      {truncatedFields.title && <p>{title}</p>}
      {truncatedFields.description && description && <p>{description}</p>}
      {truncatedFields.value && isTextValue && <p>{value}</p>}
    </div>
  ) : null;
  const cardContent = (
    <>
      <div
        className="absolute -right-10 -top-10 h-24 w-24 rounded-full blur-2xl"
        style={{
          background: colors.glow,
        }}
      />

      <div className="relative z-10 min-w-0">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg backdrop-blur-sm"
              style={{
                backgroundColor: colors.iconBg,
                color: colors.iconColor,
              }}
            >
              {colors.icon}
            </div>

            <p
              ref={titleRef}
              className="min-w-0 truncate text-xs font-semibold text-white/80"
            >
              {title}
            </p>
          </div>

          {(description || to) && (
            <div className="flex shrink-0 items-center gap-1.5">
              {description && (
                <span
                  ref={descriptionRef}
                  className="max-w-[7rem] truncate text-xs font-semibold text-white/75"
                >
                  {description}
                </span>
              )}

              {to && (
                <span
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white/85 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  <ArrowUpRight size={14} strokeWidth={2.4} />
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-4">
          {isTextValue ? (
            <h2
              ref={valueRef}
              className="truncate text-2xl font-bold leading-none tracking-tight text-white"
            >
              {value}
            </h2>
          ) : (
            <div className="flex h-7 items-center">{value}</div>
          )}
        </div>
      </div>
    </>
  );

  const cardElement = to ? (
    <Link
      to={to}
      aria-label={`Abrir ${title}`}
      className={cardClassName}
      style={cardStyle}
    >
      {cardContent}
    </Link>
  ) : (
    <div className={cardClassName} style={cardStyle}>
      {cardContent}
    </div>
  );

  return (
    <Tooltip content={tooltipContent} disabled={!hasCardTooltip}>
      {cardElement}
    </Tooltip>
  );
};
