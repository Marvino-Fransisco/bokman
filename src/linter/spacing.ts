export const SPACING = "padding-line-between-statements";

const BLOCKS = ["multiline-block-like", "multiline-const", "multiline-let", "multiline-expression"];
const DECLARATIONS = ["const", "let"];

export const spacing = [
  { blankLine: "always", prev: "import", next: "*" },
  { blankLine: "any", prev: "import", next: "import" },
  { blankLine: "always", prev: "*", next: ["return", "throw"] },
  { blankLine: "always", prev: DECLARATIONS, next: "*" },
  { blankLine: "always", prev: "*", next: DECLARATIONS },
  { blankLine: "any", prev: DECLARATIONS, next: DECLARATIONS },
  { blankLine: "always", prev: BLOCKS, next: "*" },
  { blankLine: "always", prev: "*", next: BLOCKS },
];
