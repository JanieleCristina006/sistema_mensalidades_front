import { Tailspin } from "ldrs/react";
import "ldrs/react/Tailspin.css";

export const Spinner = () => {
  return (
    <div className="flex items-center justify-center">
      <Tailspin
        size={40}
        stroke={5}
        speed={0.9}
        color="#0F766E"
      />
    </div>
  );
};