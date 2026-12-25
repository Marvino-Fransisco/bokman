export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  action?: () => void;
  keywords?: readonly string[];
  description?: string;
  icon?: React.ReactNode;
  children?: readonly CommandItem[];
}
export interface CommandSelection {
  modifier: boolean;
}
export type CommandProps = React.ComponentPropsWithoutRef<"div"> & {
  label: string;
  items: readonly CommandItem[];
  onItemSelect?: (item: CommandItem, selection: CommandSelection) => void;
  empty?: React.ReactNode;
  selected?: readonly string[];
  multiple?: boolean;
  onSearch?: (query: string) => void;
  filter?: boolean;
  loading?: boolean;
  recent?: readonly string[];
  renderItem?: (item: CommandItem, active: boolean) => React.ReactNode;
  preview?: (item: CommandItem) => React.ReactNode;
  footer?: React.ReactNode;
};
export type CommandOptions = Pick<CommandProps, "items" | "onItemSelect" | "onSearch" | "filter" | "recent">;
export type CommandGroups = Map<string, CommandItem[]>;
