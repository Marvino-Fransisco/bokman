import { useRef, useState } from "react";
import { SIDEBAR_MAX_WIDTH, SIDEBAR_MIN_WIDTH, SIDEBAR_STEP } from "./constants";

function direction(handle: HTMLElement) {
  return getComputedStyle(handle).direction === "rtl" ? -1 : 1;
}

const clamp = (value: number) => Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, Math.round(value)));

export function useSidebarResize(defaultWidth: number, onWidthChange?: (width: number) => void) {
  const [width, setWidth] = useState(() => clamp(defaultWidth));
  const [resetting, setResetting] = useState(false);
  const origin = useRef<{ x: number; width: number } | null>(null);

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

      setResetting(false);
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
      setResetting(true);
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
        resize(keys[event.key]!);
      }
    },
  };

  return { width, resetting, settle: () => setResetting(false), handle };
}
