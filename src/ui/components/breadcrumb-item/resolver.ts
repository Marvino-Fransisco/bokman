import type { BreadcrumbLink, BreadcrumbNavigate, BreadcrumbOpen, BreadcrumbView } from "./type";

const NEW_TAB = "noopener,noreferrer";

export function follow(
  href: string | undefined,
  open: BreadcrumbOpen,
  navigate?: BreadcrumbNavigate,
  view: BreadcrumbView = window,
): void {
  if (!href) {
    return;
  }

  if (open !== "same-tab") {
    view.open(href, "_blank", NEW_TAB);
  }

  if (open !== "new-tab") {
    (navigate ?? ((target) => view.location.assign(target)))(href);
  }
}

export const isPlainClick = (event: React.MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

export const resolveElement = (href: string | undefined, onClick: unknown) => (href || onClick ? "a" : "span");

export function resolveLink({ href, asChild, external, open, onNavigate, onClick }: BreadcrumbLink) {
  const scripted = open !== "same-tab" || Boolean(onNavigate);

  return {
    handled: Boolean(href) && !asChild && !external && scripted,
    linked: Boolean(href) || Boolean(onClick) || asChild,
  };
}
