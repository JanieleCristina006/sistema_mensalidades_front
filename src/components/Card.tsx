import type { ReactNode } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CreditCard,
  DollarSign,
  PackageCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

type CardTone = "primary" | "success" | "warning" | "info" | "plans";

type CardProps = {
  title: string;
  value: string;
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

export const Card = ({
  title,
  value,
  description,
  tone = "primary",
  to,
}: CardProps) => {
  const colors = toneStyles[tone];
  const cardClassName =
    "group relative block min-h-25 min-w-0 overflow-hidden rounded-xl px-4 py-3 text-left no-underline shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:ring-offset-2 focus:ring-offset-[var(--color-background)]";
  const cardStyle = {
    background: colors.gradient,
  };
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

            <p className="min-w-0 truncate text-xs font-semibold text-white/80">
              {title}
            </p>
          </div>

          {(description || to) && (
            <div className="flex shrink-0 items-center gap-1.5">
              {description && (
                <span className="text-xs font-semibold text-white/75">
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
          <h2 className="truncate text-2xl font-bold leading-none tracking-tight text-white">
            {value}
          </h2>
        </div>
      </div>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        aria-label={`Abrir ${title}`}
        className={cardClassName}
        style={cardStyle}
      >
        {cardContent}
      </Link>
    );
  }

  return (
    <div
      className={cardClassName}
      style={cardStyle}
    >
      {cardContent}
    </div>
  );
};
