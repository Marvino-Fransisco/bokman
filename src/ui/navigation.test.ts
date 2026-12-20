import { test, expect } from "bun:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Navbar } from "./components/navbar";
import { NavbarContent } from "./components/navbar-content";
import { NavbarLink } from "./components/navbar-link";
import { SidebarProvider } from "./components/sidebar-provider";
import { Sidebar } from "./components/sidebar";
import { SidebarLink } from "./components/sidebar-link";

test("navigation exposes active routes, mobile disclosure and collapsed labels", () => {
  const nav = render(
    h(Navbar, { sticky: true }, h(NavbarContent, null, h(NavbarLink, { active: true, href: "/" }, "Home"))),
  );

  expect(nav).toContain('aria-current="page"');
  expect(nav).toContain('aria-expanded="false"');
  expect(nav).toContain("sticky");

  const side = render(
    h(
      SidebarProvider,
      { defaultCollapsed: true },
      h(Sidebar, { collapsible: true }, h(SidebarLink, { href: "/" }, "Overview")),
    ),
  );

  expect(side).toContain("Overview");
  expect(side).toContain('data-collapsed="true"');
});
