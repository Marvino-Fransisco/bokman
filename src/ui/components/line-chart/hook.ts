import { useCallback, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useChartSync } from "../chart-sync";
import { DEFAULT_WIDTH } from "./constants";
import { indexAt } from "./scale";
import type { Scale } from "./type";
import type { LineChartPoint } from "./type";

const KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export function useActivePoint(points: readonly LineChartPoint[], scale: Scale | undefined) {
  const [own, setOwn] = useState<number | null>(null);
  const sync = useChartSync();
  const last = points.length - 1;
  const index = sync?.date ? indexAt(points, Date.parse(sync.date)) : own;

  const setIndex = (next: number | null) => {
    setOwn(next);
    sync?.setDate(next === null ? null : (points[next]?.date ?? null));
  };

  return {
    index,
    handlers: {
      onPointerMove(event: PointerEvent<SVGSVGElement>) {
        const box = event.currentTarget.getBoundingClientRect();

        setIndex(indexAt(points, scale?.dateAt(event.clientX - box.left) ?? 0));
      },
      onPointerLeave() {
        setIndex(null);
      },
      onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
        const change = KEYS[event.key];

        if (change) {
          event.preventDefault();
          setIndex(Math.min(last, Math.max(0, (index ?? last) + change)));
        }
      },
    },
  };
}

export function useWidth() {
  const [width, setWidth] = useState(DEFAULT_WIDTH);

  const ref = useCallback((element: HTMLDivElement | null) => {
    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => setWidth(element.clientWidth || DEFAULT_WIDTH));

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
