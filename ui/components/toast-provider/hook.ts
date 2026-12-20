"use client";

import { useContext, useMemo, useRef, useState } from "react";
import { ToastContext } from "./context";
import type { ToastApi, ToastItem } from "./type";

export function useToast(): ToastApi {
  const api = useContext(ToastContext);

  if (!api) {
    throw new Error("useToast needs a ToastProvider above it");
  }

  return api;
}

export function useToastItems() {
  const [items, setItems] = useState<readonly ToastItem[]>([]);
  const count = useRef(0);

  const api = useMemo<ToastApi>(
    () => ({
      show(options) {
        count.current += 1;

        const id = String(count.current);

        setItems((current) => [...current.filter((item) => item.open), { ...options, id, open: true }]);

        return id;
      },
      dismiss(id) {
        setItems((current) => current.map((item) => (item.id === id ? { ...item, open: false } : item)));
      },
    }),
    [],
  );

  return { items, api };
}
