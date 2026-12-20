export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  action?: () => void;
}
export type CommandProps = React.ComponentPropsWithoutRef<"div"> & {
  label: string;
  items: readonly CommandItem[];
  onItemSelect?: (item: CommandItem) => void;
  empty?: React.ReactNode;
  selected?: readonly string[];
  multiple?: boolean;
};
