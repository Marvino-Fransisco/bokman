import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Card, type CardProps } from "./components/card";
import { alertVariants } from "./components/alert/variants";
import { toastVariants } from "./components/toast/variants";

function renderCard(props: CardProps) {
  return renderToStaticMarkup(createElement(Card, props));
}

test("Card preserves defaults and explicit elevation overrides muted", () => {
  expect(renderCard({})).toContain("bg-base");
  expect(renderCard({ variant: "muted" })).toContain("bg-light");

  for (const elevation of ["base", "background", "light", "transparent"] as const) {
    const html = renderCard({ variant: "muted", elevation });

    expect(html.match(/\bbg-[a-z]+/g)).toEqual([`bg-${elevation}`]);
    expect(html).not.toContain("elevation=");
  }

  expect(renderCard({ elevation: "light", className: "bg-transparent" })).not.toContain("bg-light");
});

test("Alert and Toast retain their existing semantic variants", () => {
  for (const variants of [alertVariants, toastVariants]) {
    expect(variants({ variant: "destructive" })).toContain("text-error");
    expect(variants({ variant: "warning" })).toContain("bg-warning");
    expect(variants({ variant: "success" })).toContain("border-success");
  }
});
