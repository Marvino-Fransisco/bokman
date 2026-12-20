import { expect, test } from "bun:test";
import { ESLint } from "eslint";

const eslint = new ESLint({ cwd: import.meta.dir });

test("UI lint rejects useEffect even through aliases and namespace access", async () => {
  for (const source of [
    'import { useEffect as effect } from "react";',
    'import * as R from "react"; R.useEffect(() => {});',
    'React["useEffect"](() => {});',
    "const { useEffect: effect } = React;",
    "useEffect(() => {});",
  ]) {
    const [result] = await eslint.lintText(source, { filePath: "example.tsx" });

    expect(result.messages.some(({ ruleId, severity }) => ruleId === "no-restricted-syntax" && severity === 2)).toBe(
      true,
    );
  }
});
