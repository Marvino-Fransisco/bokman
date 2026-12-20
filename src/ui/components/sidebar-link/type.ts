export type SidebarLinkProps = React.ComponentPropsWithoutRef<"a"> & {
  active?: boolean;
  icon?: React.ComponentType<{ size?: number }>;
};
