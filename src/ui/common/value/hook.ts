import { useState } from "react";

export function useValue<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [state, setState] = useState(initial);

  const change = (next: T) => {
    if (value === undefined) {
      setState(next);
    }

    onChange?.(next);
  };

  return [value === undefined ? state : value, change] as const;
}
