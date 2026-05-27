import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Tooltip } from "./Tooltip";

type TruncatedTextProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
  tooltip?: ReactNode;
  tooltipSide?: "top" | "right" | "bottom" | "left";
};

export const TruncatedText = ({
  children,
  className = "",
  tooltip,
  tooltipSide = "top",
  ...props
}: TruncatedTextProps) => {
  const textRef = useRef<HTMLSpanElement>(null);
  const [isTruncated, setIsTruncated] = useState(false);

  const updateTruncation = useCallback(() => {
    const textElement = textRef.current;

    if (!textElement) {
      return;
    }

    setIsTruncated(
      textElement.scrollWidth > textElement.clientWidth ||
        textElement.scrollHeight > textElement.clientHeight,
    );
  }, []);

  useLayoutEffect(() => {
    updateTruncation();

    const textElement = textRef.current;

    if (!textElement || typeof ResizeObserver === "undefined") {
      return;
    }

    const resizeObserver = new ResizeObserver(updateTruncation);
    resizeObserver.observe(textElement);

    return () => resizeObserver.disconnect();
  }, [children, updateTruncation]);

  return (
    <Tooltip
      content={tooltip ?? children}
      side={tooltipSide}
      disabled={!isTruncated}
    >
      <span ref={textRef} className={className} {...props}>
        {children}
      </span>
    </Tooltip>
  );
};
