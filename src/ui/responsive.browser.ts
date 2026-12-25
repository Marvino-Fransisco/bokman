import { chromium } from "playwright-core";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const root = resolve(import.meta.dir, "storybook-static");
const { entries } = await Bun.file(`${root}/index.json`).json();

const stories = Object.keys(entries).filter(
  (id) => entries[id].type === "story" && (!process.argv[2] || new RegExp(process.argv[2]).test(id)),
);

assert(stories.length);

if (!process.argv[2]) {
  for (const component of readdirSync(resolve(import.meta.dir, "components"), { withFileTypes: true })) {
    if (component.isDirectory()) {
      assert(stories.some((id) => id.startsWith(component.name + "--")), `Missing stories for ${component.name}`);
    }
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const path = resolve(root, "." + new URL(request.url).pathname);

    return path.startsWith(root + "/") ? new Response(Bun.file(path)) : new Response(null, { status: 404 });
  },
});

const failures: string[] = [];

async function measure() {
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const errors = [];

  if (document.documentElement.scrollWidth > innerWidth) {
    errors.push(`page width ${document.documentElement.scrollWidth}`);
  }

  if (innerWidth < 1024) {
    for (const target of document.querySelectorAll<HTMLElement>(
      "button, input:not([type=hidden]), select, textarea, a[href], [role=option], [role=menuitem]",
    )) {
      if (!target.offsetWidth || target.closest("[inert], [aria-hidden=true]")) {
        continue;
      }

      if (target.offsetHeight < 44 || target.offsetWidth < 44) {
        errors.push(`${target.getAttribute("role") ?? target.tagName} ${target.offsetWidth}x${target.offsetHeight}`);
      }
    }
  }

  return [...new Set(errors)];
}

function measureControls() {
  const scale: Record<string, number> = { "h-8": 32, "h-9": 36, "h-10": 40, "size-8": 32, "size-9": 36, "size-10": 40 };

  if (innerWidth < 1024) {
    return [];
  }

  const tokens = [...document.querySelectorAll<HTMLElement>("button, input, [role=combobox], [role=group]")].flatMap(
    (control) => {
      const token = [...control.classList].find((name) => name in scale);
      const wrong = token && control.offsetHeight && control.offsetHeight !== scale[token];

      return wrong ? [`${control.getAttribute("role") ?? control.tagName} ${token} is ${control.offsetHeight}px high`] : [];
    },
  );

  const rows = [...document.querySelectorAll<HTMLElement>("[data-control-row] > *")].flatMap((control) => {
    const expected = control.parentElement?.dataset["controlRow"];
    const height = control.getBoundingClientRect().height;

    return height === Number(expected)
      ? []
      : [`control row ${expected}: ${control.tagName}.${control.className.slice(0, 40)} is ${height}px high`];
  });

  return [...new Set([...tokens, ...rows])];
}

async function checkSidebar(page: import("playwright-core").Page, width: number) {
  const trigger = page.getByRole("button", { name: "Toggle sidebar" });
  const handle = page.getByRole("separator", { name: "Resize Navigation" });

  if (width < 1024) {
    assert.equal(await trigger.getAttribute("aria-haspopup"), "dialog");
    await trigger.click();
    await page.getByRole("dialog").waitFor();
    assert.equal(await handle.count(), 0);
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });

    return;
  }

  const sidebar = page.getByRole("complementary");
  const box = await handle.boundingBox();

  assert(box);

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;

  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 64, y);
  await page.mouse.up();
  assert.equal((await sidebar.boundingBox())?.width, 320);
  await handle.press("Home");
  assert.equal((await sidebar.boundingBox())?.width, 192);
  await handle.press("End");
  assert.equal((await sidebar.boundingBox())?.width, 480);
  await handle.press("ArrowLeft");
  await trigger.click();
  assert.equal(await handle.count(), 0);
  await page.waitForTimeout(400);
  assert.equal((await sidebar.boundingBox())?.width, 56);
  assert.equal((await sidebar.boundingBox())?.height, 800);
  await trigger.click();
  await page.waitForTimeout(400);
  assert.equal((await sidebar.boundingBox())?.width, 464);
  await handle.dblclick();
  await page.waitForTimeout(400);
  assert.equal((await sidebar.boundingBox())?.width, 256);
}

async function check(page: import("playwright-core").Page, id: string) {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(`${server.url}iframe.html?id=${id}&viewMode=story`);
  await page.waitForSelector("body.sb-show-main #storybook-root > *", { state: "attached" });

  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });

    const problems = [...(await page.evaluate(measure)), ...(await page.evaluate(measureControls))];

    if (problems.length) {
      failures.push(`${id} ${width}: ${problems.join(", ")}`);
    }

    if (id === "sidebar--default") {
      await checkSidebar(page, width);
    }

    if (id === "resizable-panel--default") {
      assert.equal(await page.getByRole("separator").isVisible(), width >= 768);

      const first = await page.getByText("Navigation", { exact: true }).boundingBox();
      const second = await page.getByText("Content", { exact: true }).boundingBox();

      assert(first && second);
      assert(width < 768 ? second.y >= first.y + first.height : second.x >= first.x + first.width);
    }

    if (id === "pagination--middle") {
      assert.equal((await page.locator('[aria-label^="Page "]:visible').count()) === 1, width < 768);
    }
  }
}

try {
  const queue = [...stories];

  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const page = await browser.newPage({ reducedMotion: "reduce" });

      page.setDefaultTimeout(6000);

      for (let id; (id = queue.shift());) {
        try {
          await check(page, id);
        } catch (error) {
          failures.push(`${id}: ${error}`);
        }
      }
    }),
  );

  console.log(`${stories.length} stories at 320, 768 and 1024px`);

  if (failures.length) {
    throw new Error(failures.sort((a, b) => a.localeCompare(b)).join("\n"));
  }
} finally {
  await browser.close();
  server.stop(true);
}
