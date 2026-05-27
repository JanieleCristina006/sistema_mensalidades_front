import { Tailspin } from "ldrs/react";
import "ldrs/react/Tailspin.css";

type SpinnerProps = {
  color?: string;
  size?: number;
  speed?: number;
  stroke?: number;
};

export const Spinner = ({
  color = "var(--color-primary)",
  size = 40,
  speed = 0.9,
  stroke = 5,
}: SpinnerProps) => {
  return (
    <div className="flex items-center justify-center">
      <Tailspin
        size={size}
        stroke={stroke}
        speed={speed}
        color={color}
      />
    </div>
  );
};
