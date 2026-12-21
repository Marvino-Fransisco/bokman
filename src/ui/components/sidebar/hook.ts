import { useRef, useState } from "react";

const min = 192;
const max = 480;

function direction(handle: HTMLElement) {
  return getComputedStyle(handle).direction === "rtl" ? -1 : 1;
}

export function useSidebarResize() {
  const [width, setWidth] = useState(256);
  const origin = useRef<{ x: number; width: number } | null>(null);

  function resize(value: number) {
    setWidth(Math.max(min, Math.min(max, Math.round(value))));
  }

  const handle = {
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": width,
    "aria-valuetext": `${width} pixels`,
    onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
      if (!event.isPrimary || event.button !== 0) {
        return;
      }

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
    onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
      const step = direction(event.currentTarget) * 16;
      const keys: Record<string, number> = { ArrowLeft: width - step, ArrowRight: width + step, Home: min, End: max };

      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        resize(keys[event.key]);
      }
    },
  };

  return { width, handle };
}
