import type { AnchorHTMLAttributes, ReactNode } from "react";
import type { LoadingProps } from "../../common/loading/type";
import type { RadiusProps } from "../../common/radius/type";
import type { IconName } from "../icon";

export type BreadcrumbOpen = "same-tab" | "new-tab" | "both";

export type BreadcrumbMenuItem = {
  id: string;
  label: ReactNode;
  href?: string;
  open?: BreadcrumbOpen;
  icon?: IconName;
  current?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
};

export type BreadcrumbNavigate = (href: string) => void;

export interface BreadcrumbItemProps
  extends LoadingProps, RadiusProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "target"> {
  current?: boolean;
  asChild?: boolean;
  open?: BreadcrumbOpen;
  icon?: IconName;
  menu?: readonly BreadcrumbMenuItem[];
  menuLabel?: string;
  onNavigate?: BreadcrumbNavigate;
}

export interface BreadcrumbView {
  open: (href: string, target: string, features: string) => unknown;
  location: { assign: (href: string) => void };
}

export interface BreadcrumbLink {
  href: string | undefined;
  asChild: boolean;
  external: boolean;
  open: BreadcrumbOpen;
  onNavigate: BreadcrumbNavigate | undefined;
  onClick: unknown;
}

export interface BreadcrumbMenuProps extends RadiusProps {
  label: string;
  items: readonly BreadcrumbMenuItem[];
  onNavigate?: BreadcrumbNavigate;
}
