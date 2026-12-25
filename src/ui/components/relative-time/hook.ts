import { useCallback, useState } from "react";
import { TICK } from "./constants";

export function useNow(fixed: number | undefined, live: boolean) {
  const [clock, setClock] = useState(() => Date.now());

  const ref = useCallback(
    (element: HTMLTimeElement | null) => {
      if (!element || !live || fixed !== undefined) {
        return;
      }

      const timer = setInterval(() => setClock(Date.now()), TICK);

      return () => clearInterval(timer);
    },
    [fixed, live],
  );

  return { now: fixed ?? clock, ref };
}
