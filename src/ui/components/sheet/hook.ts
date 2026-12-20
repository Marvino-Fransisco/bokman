"use client";

import { useRef, useState, type PointerEvent } from "react";
import { CLOSE_DISTANCE, FLICK_DISTANCE, FLICK_SPEED } from "./constants";
import type { SheetDrag, SheetOpenProps, SheetSide } from "./type";

export function useOpen({ open, defaultOpen = false, onOpenChange }: SheetOpenProps) {
  const [inner, setInner] = useState(defaultOpen);

  const setOpen = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };

  return [open ?? inner, setOpen] as const;
}

export function useDragToClose(side: SheetSide, close: () => void) {
  const drag = useRef<SheetDrag | null>(null);
  const direction = side === "right" || side === "bottom" ? 1 : -1;
  const horizontal = side === "left" || side === "right";

  const travel = (event: PointerEvent, start: SheetDrag) => {
    const distance = horizontal ? event.clientX - start.x : event.clientY - start.y;

    return Math.max(0, distance * direction);
  };

  const stop = () => {
    delete drag.current?.content.dataset["dragging"];
    drag.current = null;
  };

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const content = event.currentTarget.parentElement;

      if (!content || event.button !== 0) {
        return;
      }

      event.currentTarget.setPointerCapture(event.pointerId);
      content.style.setProperty("--sheet-drag", "0px");
      content.dataset["dragging"] = "";
      drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, content };
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const start = drag.current;

      start?.content.style.setProperty("--sheet-drag", `${travel(event, start) * direction}px`);
    },
    onPointerUp(event: PointerEvent<HTMLElement>) {
      const start = drag.current;

      if (!start) {
        return;
      }

      const distance = travel(event, start);
      const speed = distance / Math.max(1, event.timeStamp - start.time);

      stop();

      if (distance > CLOSE_DISTANCE || (distance > FLICK_DISTANCE && speed > FLICK_SPEED)) {
        close();
      }
    },
    onPointerCancel: stop,
  };
}
