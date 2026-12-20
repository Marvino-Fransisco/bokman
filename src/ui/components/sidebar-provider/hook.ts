import { useCallback, useContext, useSyncExternalStore } from "react";
import { SidebarContext } from "./context";

const desktopQuery = "(min-width: 48rem)";
const isDesktop = () => window.matchMedia(desktopQuery).matches;

export function useDesktop(setOpen: (open: boolean) => void) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const query = window.matchMedia(desktopQuery);

      function change() {
        setOpen(false);
        notify();
      }

      query.addEventListener("change", change);

      return () => query.removeEventListener("change", change);
    },
    [setOpen],
  );

  return useSyncExternalStore(subscribe, isDesktop, () => true);
}

export function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error("Sidebar requires SidebarProvider");
  }

  return context;
}
