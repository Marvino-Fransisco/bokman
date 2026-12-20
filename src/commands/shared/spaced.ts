import { Linter } from "eslint";
import tseslint from "typescript-eslint";
import { SPACING, spacing } from "../../linter/spacing";

const linter = new Linter();

export const spaced = (text: string): string =>
  linter.verifyAndFix(
    text,
    [
      {
        files: ["**/*.ts"],
        languageOptions: { parser: tseslint.parser as Linter.Parser, sourceType: "module" },
        rules: { [SPACING]: ["error", ...spacing] },
      },
    ],
    { filename: "generated.ts" },
  ).output;
