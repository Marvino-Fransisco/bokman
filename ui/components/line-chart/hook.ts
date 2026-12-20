import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { DEFAULT_WIDTH } from "./constants";
import type { Scale } from "./type";
import type { LineChartPoint } from "./type";

const KEYS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

export function useActivePoint(points: readonly LineChartPoint[], scale: Scale | undefined) {
  const [index, setIndex] = useState<number | null>(null);
  const last = points.length - 1;

  return {
    index,
    handlers: {
      onPointerMove(event: PointerEvent<SVGSVGElement>) {
        const box = event.currentTarget.getBoundingClientRect();
        const time = scale?.dateAt(event.clientX - box.left) ?? 0;

        setIndex(
          Math.max(
            0,
            points.findLastIndex((point) => Date.parse(point.date) <= time),
          ),
        );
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
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);

  useEffect(() => {
    const element = ref.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => setWidth(element.clientWidth || DEFAULT_WIDTH));

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
