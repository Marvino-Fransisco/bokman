import { useState, type KeyboardEvent } from "react";

export function useInspection(count: number) {
  const [position, setPosition] = useState<number | null>(null);
  const index = Math.min(count - 1, position ?? count - 1);
  const inspect = (next: number) => setPosition(Math.max(0, Math.min(count - 1, next)));

  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    const keys: Record<string, number> = { Home: 0, End: count - 1, ArrowRight: index + 1, ArrowLeft: index - 1 };

    if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      inspect(keys[event.key]);
    }
  }

  return { index, inspect, handlers: { onKeyDown, onPointerLeave: () => setPosition(null) } };
}
