import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type {
  ComponentProps,
  ReactElement,
  ReactNode,
} from "react";

type TooltipProviderProps = {
  children: ReactNode;
};

type TooltipProps = {
  align?: ComponentProps<typeof TooltipPrimitive.Content>["align"];
  children: ReactElement;
  content: ReactNode;
  disabled?: boolean;
  side?: ComponentProps<typeof TooltipPrimitive.Content>["side"];
};

export const TooltipProvider = ({ children }: TooltipProviderProps) => {
  return (
    <TooltipPrimitive.Provider delayDuration={250} skipDelayDuration={100}>
      {children}
    </TooltipPrimitive.Provider>
  );
};

export const Tooltip = ({
  align = "center",
  children,
  content,
  disabled = false,
  side = "top",
}: TooltipProps) => {
  if (disabled || !content) {
    return children;
  }

  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>
        {children}
      </TooltipPrimitive.Trigger>

      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          align={align}
          side={side}
          sideOffset={8}
          className="z-[80] max-w-[calc(100vw-2rem)] rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] shadow-[0_12px_28px_rgba(15,23,42,0.18)] sm:max-w-xs"
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-[var(--color-surface)]" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
};
