import type { ReactNode } from "react";
import {
  AlertCircle,
  CreditCard,
  DollarSign,
  Users,
} from "lucide-react";

type CardTone = "primary" | "success" | "warning" | "info";

type CardProps = {
  title: string;
  value: string;
  description?: string;
  tone?: CardTone;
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
};

export const Card = ({
  title,
  value,
  description,
  tone = "primary",
}: CardProps) => {
  const colors = toneStyles[tone];

  return (
    <div
      className="relative min-h-25 min-w-0 overflow-hidden rounded-xl px-4 py-3 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
      style={{
        background: colors.gradient,
      }}
    >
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

          {description && (
            <span className="shrink-0 text-xs font-semibold text-white/75">
              {description}
            </span>
          )}
        </div>

        <div className="mt-4">
          <h2 className="truncate text-2xl font-bold leading-none tracking-tight text-white">
            {value}
          </h2>
        </div>
      </div>
    </div>
  );
};
