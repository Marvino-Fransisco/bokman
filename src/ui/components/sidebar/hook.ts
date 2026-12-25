import { useRef, useState } from "react";
import { SIDEBAR_MAX_WIDTH, SIDEBAR_MIN_WIDTH, SIDEBAR_STEP } from "./constants";

function direction(handle: HTMLElement) {
  return getComputedStyle(handle).direction === "rtl" ? -1 : 1;
}

const clamp = (value: number) => Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, Math.round(value)));

export function useSidebarResize(defaultWidth: number, small: boolean, onWidthChange?: (width: number) => void) {
  const [width, setWidth] = useState(() => clamp(defaultWidth));
  const [animating, setAnimating] = useState(false);
  const [previous, setPrevious] = useState(small);
  const origin = useRef<{ x: number; width: number } | null>(null);

  if (previous !== small) {
    setPrevious(small);
    setAnimating(true);
  }

  function resize(value: number) {
    const next = clamp(value);

    setWidth(next);
    onWidthChange?.(next);
  }

  const handle = {
    "aria-valuemin": SIDEBAR_MIN_WIDTH,
    "aria-valuemax": SIDEBAR_MAX_WIDTH,
    "aria-valuenow": width,
    "aria-valuetext": `${width} pixels`,
    onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
      if (!event.isPrimary || event.button !== 0) {
        return;
      }

      setAnimating(false);
      event.currentTarget.setPointerCapture(event.pointerId);
      origin.current = { x: event.clientX, width };
    },
    onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
      const start = origin.current;

      if (start && event.currentTarget.hasPointerCapture(event.pointerId)) {
        resize(start.width + direction(event.currentTarget) * (event.clientX - start.x));
      }
    },
    onLostPointerCapture() {
      origin.current = null;
    },
    onDoubleClick() {
      setAnimating(true);
      resize(defaultWidth);
    },
    onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
      const step = direction(event.currentTarget) * SIDEBAR_STEP;

      const keys: Record<string, number> = {
        ArrowLeft: width - step,
        ArrowRight: width + step,
        Home: SIDEBAR_MIN_WIDTH,
        End: SIDEBAR_MAX_WIDTH,
        Enter: defaultWidth,
      };

      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        setAnimating(false);
        resize(keys[event.key]!);
      }
    },
  };

  return { width, animating, settle: () => setAnimating(false), handle };
}
