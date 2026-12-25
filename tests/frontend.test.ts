import { afterAll, describe, expect, test } from "bun:test";
import { Linter } from "eslint";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { addComponent, addUi, addView } from "../src/commands/add/frontend";
import { setup } from "../src/commands/setup/setup";
import { frontendRules, react } from "../src";

type Source = { path: string; code: string; also?: string[] };

const base = mkdtempSync(path.join(tmpdir(), "bokman-frontend-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));

const view = "src/modules/macro/views/home-view.tsx";
const button = "components/button/button.tsx";
const complete = ["components/button/index.ts", "components/button/type.ts", "components/button/button.stories.tsx"];
const component =
  'export const Button = forwardRef<A, ButtonProps>((props, ref) => <button ref={ref} {...props} />);\nButton.displayName = "Button";';

const cases: Record<string, { bad: Source[]; good: Source[] }> = {
  BKU001: {
    bad: [
      { path: button, code: component },
      { path: button, code: component, also: complete.slice(0, 2) },
      { path: button, code: component, also: complete.slice(1) },
      { path: "components/button/helpers.ts", code: "" },
      { path: "components/button/parts/context.ts", code: "" },
    ],
    good: [{ path: button, code: component, also: complete }],
  },
  BKU002: {
    bad: [{ path: button, code: 'const a = cva("x");' }],
    good: [{ path: "components/button/variants.ts", code: 'export const a = cva("x");' }],
  },
  BKU003: {
    bad: [
      { path: button, code: "export const Button = () => <button />;" },
      { path: button, code: "export const Other = 1;" },
    ],
    good: [{ path: button, code: component, also: complete }],
  },
  BKU004: {
    bad: [
      { path: button, code: "type ButtonProps = {};" },
      { path: "components/button/context.ts", code: "export interface ButtonContextValue {}" },
      { path: view, code: "export function HomeView({ a }: { a: string }) { return a; }" },
    ],
    good: [
      {
        path: view,
        code: "type HomeViewProps = { a: string };\nexport function HomeView({ a }: HomeViewProps) { return a; }",
      },
    ],
  },
  BKU005: {
    bad: [
      { path: view, code: 'const a = <p className="p-2 hover:bg-gray-500" />;' },
      { path: view, code: 'const a = <p className="text-[#fff]" />;' },
      { path: view, code: 'const a = "#ff0000";' },
    ],
    good: [{ path: view, code: 'const a = <a href="#top" className="bg-muted text-success border-l-2" />;' }],
  },
  BKU006: {
    bad: [
      { path: view, code: "const a = <button />;" },
      { path: view, code: 'import { Dialog } from "radix-ui";' },
    ],
    good: [
      { path: view, code: "const a = <Button />;" },
      { path: button, code: component, also: complete },
    ],
  },
  BKU007: {
    bad: [{ path: view, code: "export function A() { return null; }\nexport const B = () => null;" }],
    good: [{ path: view, code: "export function A() { return null; }\nexport const LIMIT_OF = 1;" }],
  },
  BKU008: {
    bad: [
      { path: view, code: "const a = <p className={`p-2 ${b}`} />;" },
      { path: view, code: 'const a = <p className={"p-2 " + b} />;' },
    ],
    good: [{ path: view, code: 'const a = <p className={cn("p-2", b)} />;' }],
  },
  BKU009: {
    bad: [
      { path: "src/app/page.tsx", code: "export default function Page() { const [a] = useState(1); return a; }" },
      { path: "src/app/(x)/page.tsx", code: '"use client";\nexport default function Page() { return null; }' },
    ],
    good: [{ path: "src/app/page.tsx", code: "export default function Page() { return <HomeView />; }" }],
  },
  BKU010: {
    bad: [{ path: view, code: 'import { A } from "@/modules/billing/views/a-view";' }],
    good: [{ path: view, code: 'import { A } from "@/modules/billing";\nimport { B } from "@/modules/macro/api/b";' }],
  },
  BKU011: {
    bad: [
      { path: view, code: "export function A() { useState(1); return null; }" },
      { path: view, code: "export function A() { return <Button onClick={() => 1} />; }" },
      { path: view, code: '"use client";\nexport function A() { return null; }' },
      { path: "components/label/label.tsx", code: 'import { Label } from "radix-ui";' },
    ],
    good: [
      { path: view, code: '"use client";\nexport function A() { useState(1); return null; }' },
      { path: view, code: "export function A() { return <p />; }" },
    ],
  },
  BKU012: {
    bad: [{ path: view, code: 'fetch("/a");' }],
    good: [{ path: "src/modules/macro/api/get-a.ts", code: 'fetch("/a");' }],
  },
  BKU013: {
    bad: [{ path: "src/modules/macro/views/HomeView.tsx", code: "" }],
    good: [
      { path: "src/app/(landing)/[code]/not-found.tsx", code: "" },
      { path: ".storybook/main.ts", code: "" },
    ],
  },
  BKU014: {
    bad: [{ path: view, code: "const a = <p style={{ width: 1 }} />;" }],
    good: [{ path: view, code: 'const a = <p style={{ "--width": 1 }} />;' }],
  },
  BKU015: {
    bad: [
      { path: "components/button/button.tsx", code: "const A = createContext(null);" },
      { path: "components/button/context.ts", code: "const a = useContext(A);" },
    ],
    good: [
      { path: "components/button/context.ts", code: '"use client";\nexport const A = createContext(null);' },
      { path: "components/button/hook.ts", code: '"use client";\nexport const useA = () => useContext(A);' },
    ],
  },
  BKU016: {
    bad: [
      { path: "components/button/hook.ts", code: 'import { A } from "../form-field/context";' },
      { path: "components/button/index.ts", code: "export const a = 1;" },
    ],
    good: [
      {
        path: "components/button/hook.ts",
        code: 'import { A } from "../form-field";\nimport { cn } from "../../util";',
      },
      { path: "components/button/index.ts", code: 'export * from "./button";' },
    ],
  },
  BKU017: {
    bad: [
      { path: view, code: 'import { Button } from "bokman-ui";' },
      { path: view, code: 'import { Button } from "bokman-ui/button/variants";' },
      { path: view, code: 'import { Button } from "bokman-ui/components/button";' },
      { path: view, code: 'import { Button } from "../../../../node_modules/bokman-ui/components/button";' },
      { path: view, code: 'const a = import("bokman-ui/button/hook");' },
      { path: view, code: 'export { a } from "bokman-ui/button/hook";' },
      { path: "components/button/index.ts", code: 'export * from "./button";' },
      { path: "components/button/index.ts", code: 'export { Button } from "../button";' },
      { path: "components/button/index.ts", code: "export const Button = 1;" },
      { path: "components/button/index.ts", code: 'export { buttonVariants } from "./variants";' },
    ],
    good: [
      { path: view, code: 'import { Button } from "bokman-ui/button";\nimport { cn } from "bokman-ui/util";' },
      { path: "src/app/layout.tsx", code: 'import "bokman-ui/styles.css";' },
      {
        path: "components/button/index.ts",
        code: 'export { Button } from "./button";\nexport type { ButtonProps } from "./type";',
      },
    ],
  },
  BKU018: {
    bad: [
      { path: "common/variants.ts", code: "export const radiusOptions = {};" },
      { path: "common/type.ts", code: "export type RadiusProps = {};" },
      { path: "common/radius/helpers/type.ts", code: "export type RadiusProps = {};" },
    ],
    good: [
      { path: "common/radius/variants.ts", code: "export const radiusOptions = {};" },
      { path: "common/radius/type.ts", code: "export type RadiusProps = {};" },
      { path: "common/font-size/constants.ts", code: "export const sizes = [];" },
      { path: "src/common/type.ts", code: "export type Options = {};" },
    ],
  },
  BKU019: {
    bad: [
      { path: "components/button/button.stories.tsx", code: "" },
      {
        path: "components/button/button.stories.tsx",
        code: 'import { Button } from ".";\nexport default { component: Button };',
      },
      {
        path: "components/button/button.stories.tsx",
        code: 'import { Card } from "../card";\nexport default { component: Card };\nexport const Default = {};',
      },
    ],
    good: [
      {
        path: "components/button/button.stories.tsx",
        code: 'import { Button } from ".";\nexport default { component: Button };\nexport const Default = {};',
      },
      { path: "src/modules/macro/views/home.stories.tsx", code: "" },
    ],
  },
};

function lint({ path: file, code, also = [] }: Source): string[] {
  const root = mkdtempSync(path.join(base, "project-"));
  for (const item of also) {
    mkdirSync(path.dirname(path.join(root, item)), { recursive: true });
    writeFileSync(path.join(root, item), "");
  }
  return new Linter({ cwd: root })
    .verify(code, react({ root }), { filename: path.join(root, file) })
    .map((message) => message.ruleId ?? `fatal: ${message.message}`);
}

describe("frontend rules", () => {
  test("every rule has a case", () => {
    expect(Object.keys(cases)).toEqual(frontendRules.map((rule) => rule.id));
  });
  for (const [id, { bad, good }] of Object.entries(cases))
    test(id, () => {
      for (const source of bad) expect(lint(source)).toContain(`bokman/${id.toLowerCase()}`);
      for (const source of good) {
        const found = lint(source);
        expect(found).not.toContain(`bokman/${id.toLowerCase()}`);
        expect(found.filter((item) => item.startsWith("fatal"))).toEqual([]);
      }
    });
});

describe("frontend commands", () => {
  const project = (manifest: object, files: Record<string, string> = {}) => {
    const root = mkdtempSync(path.join(base, "app-"));
    for (const [file, text] of Object.entries({ "package.json": JSON.stringify(manifest), ...files })) {
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), text);
    }
    return root;
  };
  const read = (root: string, file: string) => readFileSync(path.join(root, file), "utf8");
  const next = { name: "web", dependencies: { next: "16.3.0", react: "19.2.8" } };

  test("add ui creates a complete palette only outside dry run", () => {
    const root = project(next, { "app/layout.tsx": "" });
    const file = "app/globals.css";
    addUi(root, true);
    expect(existsSync(path.join(root, file))).toBe(false);
    addUi(root, false);
    const css = read(root, file);
    expect(css).toStartWith('@import "tailwindcss";\n@import "bokman-ui/styles.css";');
    expect(css).toContain("color-scheme: light dark;");
    expect(css.match(/light-dark\(/g)).toHaveLength(14);
    for (const state of ["error", "warning", "confirmation", "success"]) {
      expect(css).toContain(`--bg-${state}:`);
      expect(css).toContain(`--text-${state}:`);
    }
  });

  test("add ui fills gaps without overriding existing imports, colors or scheme", () => {
    const file = "src/app/globals.css";
    const custom = `@import 'tailwindcss';\n@import 'bokman-ui/styles.css';\n:root { --primary: teal; color-scheme: dark; }\n.dark { --primary: pink; }\n/* --bg: old; */`;
    const root = project(next, { [file]: custom });
    addUi(root, false);
    const css = read(root, file);
    expect(css).toContain(custom);
    expect(css.match(/--primary:/g)).toHaveLength(2);
    expect(css.match(/color-scheme:/g)).toHaveLength(1);
    expect(css.match(/bokman-ui/g)).toHaveLength(1);
    expect(css).toContain("--bg: light-dark(");
    addUi(root, false);
    expect(read(root, file)).toBe(css);
  });

  test("add ui connects a Next.js app and can run again", () => {
    const root = project(next, {
      "package-lock.json": "{}",
      "src/app/global.css": '@import "tailwindcss";\n',
      "next.config.ts": "const nextConfig: NextConfig = {\n};\nexport default nextConfig;\n",
    });
    addUi(root, false);
    const files = ["package.json", ".npmrc", "src/app/global.css", "next.config.ts"];
    const before = files.map((file) => read(root, file));
    expect(JSON.parse(before[0]!).dependencies["bokman-ui"]).toMatch(/^file:.*\/src\/ui$/);
    expect(before[1]).toBe("install-links=true\n");
    expect(before[2]).toContain('@import "bokman-ui/styles.css";');
    expect(before[3]).toContain('transpilePackages: ["bokman-ui"]');
    addUi(root, false);
    expect(files.map((file) => read(root, file))).toEqual(before);
    expect(() => addUi(project({ name: "api" }), false)).toThrow("needs a Next.js project");
  });

  test("a generated component and view follow the rules", () => {
    const library = project({ name: "bokman-ui" });
    addComponent(library, "stat-tile", false);
    const verify = (root: string, file: string) =>
      new Linter({ cwd: root })
        .verify(read(root, file), react({ root }), { filename: path.join(root, file) })
        .map((message) => message.message);
    for (const file of ["index.ts", "type.ts", "variants.ts", "stat-tile.tsx"])
      expect(verify(library, `components/stat-tile/${file}`)).toEqual([]);
    expect(() => addComponent(library, "stat-tile", false)).toThrow("already exists");
    const app = project(next, { "src/app/page.tsx": "" });
    expect(() => addComponent(app, "a", false)).toThrow("bokman-ui project");
    addView(app, "overview", "macro", false);
    expect(verify(app, "src/modules/macro/views/overview-view.tsx")).toEqual([]);
    expect(read(app, "src/modules/macro/index.ts")).toBe('export { OverviewView } from "./views/overview-view";\n');
  });

  test("the library package exposes only the index.ts of each component", () => {
    const manifest = JSON.parse(readFileSync(path.resolve(import.meta.dirname, "../src/ui/package.json"), "utf8"));
    expect(manifest.exports).toEqual({
      "./styles.css": "./styles.css",
      "./util": "./util.ts",
      "./*": "./components/*/index.ts",
    });
  });

  test("setup gives a Next.js app the frontend rules and skills", () => {
    const root = project(next);
    setup({ target: root, dryRun: false, install: false, hooks: false, mode: "strict" });
    expect(read(root, "eslint.config.mjs")).toContain("export default react({");
    expect(read(root, "AGENTS.md")).toContain("bokman-frontend");
    expect(existsSync(path.join(root, ".agents/skills/bokman-frontend/SKILL.md"))).toBe(true);
    expect(existsSync(path.join(root, ".agents/skills/create-migration"))).toBe(false);
  });
});
