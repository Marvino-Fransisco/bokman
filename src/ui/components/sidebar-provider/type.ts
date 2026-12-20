export interface SidebarContextValue {
  id: string;
  trigger: React.RefObject<HTMLButtonElement | null>;
  desktop: boolean;
  collapsed: boolean;
  open: boolean;
  setCollapsed: (value: boolean) => void;
  setOpen: (value: boolean) => void;
}
export type SidebarProviderProps = React.ComponentPropsWithoutRef<"div"> & { defaultCollapsed?: boolean };
