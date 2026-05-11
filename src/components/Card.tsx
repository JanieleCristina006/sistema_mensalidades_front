import type { ReactNode } from "react";
import {
  Users,
  CreditCard,
  AlertCircle,
  DollarSign,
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
    gradient:
      "linear-gradient(135deg, #2E7D5A 0%, #1B6442 100%)",
    glow: "rgba(167, 215, 197, 0.25)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#EAF7F1",
    icon: <Users size={18} strokeWidth={2.2} />,
  },

  success: {
    gradient:
      "linear-gradient(135deg, #34D399 0%, #22C55E 100%)",
    glow: "rgba(74, 222, 128, 0.25)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#F0FDF4",
    icon: <CreditCard size={18} strokeWidth={2.2} />,
  },

  warning: {
    gradient:
      "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)",
    glow: "rgba(251, 191, 36, 0.25)",
    iconBg: "rgba(255,255,255,0.16)",
    iconColor: "#FFF8EB",
    icon: <AlertCircle size={18} strokeWidth={2.2} />,
  },

  info: {
    gradient:
      "linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)",
    glow: "rgba(96, 165, 250, 0.25)",
    iconBg: "rgba(255,255,255,0.14)",
    iconColor: "#EFF6FF",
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
      className="
        relative overflow-hidden rounded-3xl
        px-5 py-4
        shadow-sm
        transition-all duration-300
        hover:-translate-y-1 hover:shadow-lg
      "
      style={{
        background: colors.gradient,
      }}
    >
      {/* glow */}
      <div
        className="
          absolute -right-12 -top-12
          h-32 w-32 rounded-full blur-3xl
        "
        style={{
          background: colors.glow,
        }}
      />

      <div className="relative z-10">
        
        {/* topo */}
        <div className="flex items-center justify-between">
          
          <div className="flex items-center gap-2.5">
            
            <div
              className="
                flex h-9 w-9 items-center justify-center
                rounded-xl backdrop-blur-sm
              "
              style={{
                backgroundColor: colors.iconBg,
                color: colors.iconColor,
              }}
            >
              {colors.icon}
            </div>

            <p className="text-sm font-medium text-white/80">
              {title}
            </p>
          </div>

          {description && (
            <span className="text-xs font-semibold text-white/75">
              ↑ {description}
            </span>
          )}
        </div>

        {/* valor */}
        <div className="mt-5">
          <h2 className="text-4xl font-bold leading-none tracking-tight text-white">
            {value}
          </h2>
        </div>
      </div>
    </div>
  );
};